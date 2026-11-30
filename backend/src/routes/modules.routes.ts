import { Router, RequestHandler } from "express";
import {
  getModules,
  getModuleById,
  createModule,
  updateModule,
  deleteModule,
} from "../controllers/modules.controller";

const router = Router();

router.get("/", getModules as RequestHandler);
router.get("/:id", getModuleById as RequestHandler);
router.post("/", createModule as RequestHandler);
router.put("/:id", updateModule as RequestHandler);
router.delete("/:id", deleteModule as RequestHandler);

export default router;
