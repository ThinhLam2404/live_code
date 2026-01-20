import express from "express";
var router = express.Router();
import sessionRouter from "./code-session.router.js";
import executionRouter from "./execution.router.js";

router.use("/code-sessions", sessionRouter);
router.use("/executions", executionRouter);

export default router;
