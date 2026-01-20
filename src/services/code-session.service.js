import { v4 as uuid } from "uuid";
import CodeSession from "../models/code-session.model.js";
import { Execution } from "../models/execution.model.js";
import executionQueue from "../queue/execution.queue.js";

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
  const execution = {
    id: uuid(),
    sessionId,
    status: "QUEUED",
  };

  await Execution.create(execution);

  await executionQueue.add("execute", {
    executionId: execution.id,
    sessionId,
  });

  return { execution_id: execution.id, status: "QUEUED" };
};
