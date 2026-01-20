import { getExecution } from "../services/execution.service.js";

export const getExecutionHandler = async (req, res, next) => {
  try {
    const result = await getExecution(req.params.executionId);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
