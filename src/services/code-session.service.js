import { v4 as uuid } from "uuid";
import CodeSession from "../models/code-session.model.js";
import { Execution } from "../models/execution.model.js";
import executionQueue from "../queue/execution.queue.js";
import { connection as redis } from "../config/redis.js";
export const createSession = async ({ language, templateCode }) => {
  const session = {
    id: uuid(),
    language: language || "",
    source_code: templateCode || "",
    status: "ACTIVE",
  };

  await CodeSession.create(session);

  return { session_id: session.id, status: session.status };
};

export const autosave = async (sessionId, { source_code, language }) => {
  await CodeSession.update(sessionId, { source_code, language });
  return { session_id: sessionId, status: "ACTIVE" };
};

export const runCode = async (sessionId) => {
  const now = Date.now();
  const lastRun = await redis.get(`cooldown:${sessionId}`);
  if (lastRun && now - Number(lastRun) < 5000) {
    throw new Error("Please wait before running again");
  }
  await redis.set(`cooldown:${sessionId}`, now, "EX", 10);

  const waitingCount = await executionQueue.getWaitingCount();

  if (waitingCount > 10) {
    throw new Error("System is busy, try again later");
  }

  const execution = {
    id: uuid(),
    sessionId,
    status: "QUEUED",
  };

  await Execution.create(execution);

  await executionQueue.add(
    "execute",
    {
      executionId: execution.id,
      sessionId,
    },
    {
      timeout: 10000,
      removeOnFail: true,
    },
  );

  return { execution_id: execution.id, status: "QUEUED" };
};
