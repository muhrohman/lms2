import { Router, RequestHandler } from "express";
import {
  getSchemes,
  getSchemeById,
  createScheme,
  updateScheme,
  deleteScheme,
} from "../controllers/schemes.controller";

const router = Router();

router.get("/", getSchemes as RequestHandler);
router.get("/:id", getSchemeById as RequestHandler);
router.post("/", createScheme as RequestHandler);
router.put("/:id", updateScheme as RequestHandler);
router.delete("/:id", deleteScheme as RequestHandler);

export default router;
