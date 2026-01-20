import { Execution } from "../models/execution.model.js";

export const getExecution = async (id) => {
  const execution = await Execution.findById(id);
  if (!execution) throw new Error("Execution not found");

  return execution;
};
