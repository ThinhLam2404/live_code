# Live Code Execution Service (Edtronaut Backend Assignment)

This repository contains the backend implementation for the **Live Code Execution** feature of Edtronaut's AI-enabled Job Simulation Platform. It enables learners to write, save, and execute code asynchronously in a realistic simulation environment.

## Context

**Scenario**: Candidates applying for technical roles need to write and validate code directly inside simulation tasks without relying on external tools.
**Solution**: A secure, scalable backend system that handles code submission, queuing, execution, and result retrieval.

## Features

*   **Live Coding Session**: RESTful API to manage coding sessions (`POST`, `PATCH`).
*   **Asynchronous Execution**: Leverages **Redis** and **BullMQ** to offload code execution from the main API thread.
*   **Autosave**: dedicated endpoint to frequently save learner's progress.
*   **Observability**: Tracks execution lifecycle (`QUEUED` → `RUNNING` → `COMPLETED`/`FAILED`) with timestamps.
*   **Safety**:
    *   Time limits (hard timeout enforcement).
    *   Rate limiting (throttling execution requests per session).
    *   Basic protection against infinite loops.

## Tech Stack

*   **Language**: Node.js (v18+)
*   **Framework**: Express.js
*   **Queue**: BullMQ with Redis
*   **Database**: PostgreSQL (Session & Execution storage)
*   **Infrastructure**: Docker & Docker Compose

## Setup Instructions

### Prerequisites
*   Docker & Docker Compose

### One-Command Setup
Run the entire stack (API, Worker, Redis, Postgres) with a single command:

```bash
docker-compose up --build
```
*   **API**: `http://localhost:3000`
*   **Postgres**: Port `5432`
*   **Redis**: Port `6379`

### Manual Setup (Local Development)
1.  `npm install`
2.  Set up `.env` (see `.env.example`).
3.  `npm start` (API) and `npm run worker` (Worker).

## API Documentation

### 2.1 Live Code Session APIs

#### Create a new session
**POST** `/code-sessions`
*   Initialize language, template code, and environment.
*   **Body**: `{ "language": "javascript", "templateCode": "..." }`
*   **Response**:
    ```json
    {
      "session_id": "uuid",
      "status": "ACTIVE"
    }
    ```

#### Autosave code
**PATCH** `/code-sessions/{session_id}`
*   Called frequently during editing.
*   **Body**: `{ "language": "...", "source_code": "..." }`
*   **Response**: `{ "session_id": "...", "status": "ACTIVE" }`

#### Execute code
**POST** `/code-sessions/{session_id}/run`
*   Executes current code asynchronously. Returns immediately.
*   **Response**:
    ```json
    {
      "execution_id": "uuid",
      "status": "QUEUED"
    }
    ```

### 2.2 Code Execution APIs

#### Retrieve execution result
**GET** `/executions/{execution_id}`
*   Poll this endpoint to get status and output.
*   **Response (When COMPLETED)**:
    ```json
    {
      "execution_id": "uuid",
      "status": "COMPLETED",
      "stdout": "Hello World\n",
      "stderr": "",
      "execution_time_ms": 120
    }
    ```
*   **Possible States**: `QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `TIMEOUT`.

## Documentation

See [DESIGN.md](./DESIGN.md) for the detailed architecture, trade-offs, and scalability considerations required by the assignment.
