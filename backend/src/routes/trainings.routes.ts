import { Router, RequestHandler } from "express";
import {
  getTrainings,
  getTrainingById,
  createTraining,
  updateTraining,
  deleteTraining,
} from "../controllers/trainings.controller";

const router = Router();

router.get("/", getTrainings as RequestHandler);
router.get("/:id", getTrainingById as RequestHandler);
router.post("/", createTraining as RequestHandler);
router.put("/:id", updateTraining as RequestHandler);
router.delete("/:id", deleteTraining as RequestHandler);

export default router;
