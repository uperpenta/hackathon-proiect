import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requireClubAdmin } from "../middlewares/requireClubAdmin.js";
import {
  getAdminClubs,
  getClubStats,
  createCourt
} from "../controllers/admin.controller.js";

const router = Router();

router.get("/clubs", requireAuth, getAdminClubs);

router.get(
  "/clubs/:clubId/stats",
  requireAuth,
  requireClubAdmin,
  getClubStats
);

router.post(
  "/clubs/:clubId/courts",
  requireAuth,
  requireClubAdmin,
  createCourt
);

export default router;