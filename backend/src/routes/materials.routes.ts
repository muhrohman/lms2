import { Router, RequestHandler } from "express";
import {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from "../controllers/materials.controller";

const router = Router();

router.get("/", getMaterials as RequestHandler);
router.post("/", createMaterial as RequestHandler);
router.put("/:id", updateMaterial as RequestHandler);
router.delete("/:id", deleteMaterial as RequestHandler);

export default router;
