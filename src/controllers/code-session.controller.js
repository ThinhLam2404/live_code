import * as service from "../services/code-session.service.js";

export const createSession = async (req, res, next) => {
  try {
    const session = await service.createSession(req.body);
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
};

export const autosaveCode = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const result = await service.autosave(sessionId, req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const runCode = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const execution = await service.runCode(sessionId);
    res.status(202).json(execution);
  } catch (err) {
    next(err);
  }
};
