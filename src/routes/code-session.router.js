import { Router } from "express";
import * as controller from "../controllers/code-session.controller.js";

const router = Router();

router.post("/", controller.createSession);
router.patch("/:sessionId", controller.autosaveCode);
router.post("/:sessionId/run", controller.runCode);

export default router;
