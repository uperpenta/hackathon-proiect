import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requireClubAdmin } from "../middlewares/requireClubAdmin.js";
import {
  createClub,
  getAdminClubs,
  getClubStats,
  createCourt,
  addPricingRule,
} from "../controllers/admin.controller.js";

const router = Router();

router.post("/clubs", requireAuth, createClub);
router.get("/clubs", requireAuth, getAdminClubs);
router.get("/clubs/:clubId/stats", requireAuth, requireClubAdmin, getClubStats);
router.post("/clubs/:clubId/courts", requireAuth, requireClubAdmin, createCourt);
router.post("/clubs/:clubId/pricing-rules", requireAuth, requireClubAdmin, addPricingRule);

export default router;
