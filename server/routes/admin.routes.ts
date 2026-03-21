import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { requireClubAdmin } from "../middlewares/requireClubAdmin.js";
import {
  createClub,
  getAdminClubs,
  getClubStats,
  createCourt,
  addPricingRule,
  getPricingRules,
  deletePricingRule,
} from "../controllers/admin.controller.js";

const router = Router();

router.post("/clubs", requireAuth, createClub);
router.get("/clubs", requireAuth, getAdminClubs);
router.get("/clubs/:clubId/stats", requireAuth, requireClubAdmin, getClubStats);
router.post("/clubs/:clubId/courts", requireAuth, requireClubAdmin, createCourt);
router.get("/clubs/:clubId/pricing-rules", requireAuth, requireClubAdmin, getPricingRules);
router.post("/clubs/:clubId/pricing-rules", requireAuth, requireClubAdmin, addPricingRule);
router.delete("/clubs/:clubId/pricing-rules/:ruleId", requireAuth, requireClubAdmin, deletePricingRule);

export default router;
