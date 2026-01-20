import { Worker } from "bullmq";
import { connection } from "../config/redis.js";
import { Execution } from "../models/execution.model.js";
import CodeSession from "../models/code-session.model.js";

new Worker(
  "code-execution",
  async (job) => {
    console.log(job.data);

    const { executionId, sessionId } = job.data;

    await Execution.updateStatus(executionId, {
      status: "RUNNING",
      started_at: new Date(),
    });

    const session = await CodeSession.findById(sessionId);

    const start = Date.now();

    try {
      //
    } catch (error) {
      await Execution.updateStatus(executionId, {
        status: "FAILED",
        stdout: ``,
        stderr: "Failed to execute code",
        execution_time_ms: executionTime,
        finished_at: new Date(),
      });
    }

    await new Promise((r) => setTimeout(r, 100));

    const executionTime = Date.now() - start;
    if (executionTime > 5000) {
      await Execution.updateStatus(executionId, {
        status: "FAILED",
        stdout: ``,
        stderr: "Execution took too long",
        execution_time_ms: executionTime,
        finished_at: new Date(),
      });
    } else {
      await Execution.updateStatus(executionId, {
        status: "COMPLETED",
        stdout: `Executed:\n${session.source_code}`,
        stderr: "",
        execution_time_ms: executionTime,
        finished_at: new Date(),
      });
    }
  },
  { connection },
);
