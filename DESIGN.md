# Design Document (Architecture & Trade-offs)

## 1. Architecture Overview

### End-to-End Request Flow

The system uses an **asynchronous, event-driven architecture** to decouple the user-facing API from the resource-intensive code execution process.

1.  **Code Session Creation**:
    *   Learner starts a task.
    *   Backend creates a `CodeSession` record in PostgreSQL.
    *   Returns `session_id` to frontend.

2.  **Autosave Behavior**:
    *   Frontend sends frequent `PATCH` requests.
    *   System updates the `source_code` in the DB.
    *   *Design Choice*: Direct DB update is chosen for simplicity, but for massive scale, we could buffer updates in Redis to reduce DB write pressure.

3.  **Execution Request**:
    *   User clicks "Run".
    *   API validates rate limits (Redis key).
    *   API creates an `Execution` record (`status: QUEUED`).
    *   Job is pushed to `execution.queue` (Redis/BullMQ).
    *   API returns `execution_id` immediately (Non-blocking).

4.  **Background Execution (Worker)**:
    *   Worker consumes job from Redis.
    *   Updates status `QUEUED` -> `RUNNING`.
    *   **Isolation**: Runs code in a sandboxed process (Child Process for MVP, Docker/Firecracker for Production).
    *   Captures `stdout`, `stderr`, and execution time.
    *   Updates status to `COMPLETED`, `FAILED`, or `TIMEOUT`.

5.  **Result Polling**:
    *   Frontend polls `GET /executions/{id}`.
    *   Backend checks DB for status.
    *   If `COMPLETED`, displays output to user.

### Queue-Based Execution Design
*   **Why Queue?**: Code execution is CPU-intensive and potentially slow. Blocking the HTTP request would timeout the browser and exhaust server connections.
*   **Component**: Redis + BullMQ.
*   **Benefit**: Allows the system to handle spikes in traffic by buffering requests (backlog) without crashing. Workers can process at their own pace.

## 2. Reliability & Data Model

### Execution Lifecycle
We explicitly track state transitions for observability:
`QUEUED` → `RUNNING` → `COMPLETED` / `FAILED` / `TIMEOUT`

### Idempotency & Safety
*   **Idempotency**: Each "Run" click generates a unique UUID. The system treats every run as a distinct event, avoiding confusion.
*   **Failure Handling**:
    *   **Timeouts**: Worker enforces a strict 5000ms limit. If code runs longer (infinite loop), the process is SIGKILL'd and status set to `TIMEOUT`.
    *   **Crash Recovery**: If a worker crashes mid-job, BullMQ can be configured to retry or move to a "failed" list (Dead Letter Queue) for investigation.
    *   **Isolation**: User code errors (syntax, runtime) are caught and returned as `stderr`, not crashing the worker.

## 3. Scalability Considerations

*   **Handling Concurrency**:
    *   The Queue acts as a buffer. If 1000 users submit code at once, the API accepts them all (ms latency), and workers process them in FIFO order.
*   **Horizontal Scaling**:
    *   **Workers**: We can spin up N worker containers on different machines pointing to the same Redis instance.
    *   **API**: Stateless, scalable behind a Load Balancer.
*   **Bottlenecks**:
    *   **Database**: High write volume for status updates. *Mitigation*: Batch updates or use Redis for transient status, writing to DB only on completion.
    *   **Resource Contention**: Running many code executions on one node affects performance. *Mitigation*: Limit concurrent jobs per worker node (e.g., 4 jobs per 4-core CPU).

## 4. Trade-offs

| Decision | Choice | Alternative | Why this choice? |
| :--- | :--- | :--- | :--- |
| **Execution Env** | Node Child Process (MVP) | Docker-per-request | **Speed**. Spawning a process is ms; spawning a Docker container is 1-2s. For an intern assignment, logic is prioritized over infra complexity. **Production Gap**: Security isolation is weak. |
| **Communication** | Polling | WebSockets | **Simplicity**. Polling is stateless and easier to scale/debug initially. WebSockets add stateful complexity. |
| **Database** | PostgreSQL | NoSQL (Mongo) | **Structured Data**. The relationship between Sessions and Executions is relational. |
| **Queue** | Redis (BullMQ) | RabbitMQ/Kafka | **Speed/Simplicity**. Redis is lightweight and BullMQ provides excellent Node.js integration. |

## 5. Improvements (Production Readiness)
*   **True Sandboxing**: Switch to **Firecracker MicroVMs** or **nsjail** to prevent malicious code (file access, network attacks).
*   **WebSockets**: Push results to client in real-time.
*   **Metrics**: Prometheus/Grafana dashboard for "Average Execution Time" and "Queue Depth".
