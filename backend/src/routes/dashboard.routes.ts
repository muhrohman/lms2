import { Router, RequestHandler } from "express";
import { getAdminStats } from "../controllers/dashboard.controller";

const router = Router();

// CLEAN CODE: Gunakan RequestHandler sebagai ganti 'any'
router.get("/admin-stats", getAdminStats as RequestHandler);

export default router;
