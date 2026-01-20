import { Router } from "express";
import { getExecutionHandler } from "../controllers/execution.controller.js";

const router = Router();

router.get("/:executionId", getExecutionHandler);

export default router;
