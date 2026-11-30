import { Router, RequestHandler } from "express";
import {
  getParticipants,
  getParticipantById,
  createParticipant,
  updateParticipant,
  deleteParticipant,
} from "../controllers/participants.controller";

const router = Router();

router.get("/", getParticipants as RequestHandler);
router.get("/:id", getParticipantById as RequestHandler);
router.post("/", createParticipant as RequestHandler);
router.put("/:id", updateParticipant as RequestHandler);
router.delete("/:id", deleteParticipant as RequestHandler);

export default router;
