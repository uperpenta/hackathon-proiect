import { Router } from "express";
import { getCourts, getCourtAvailability } from "../controllers/court.controller.js";

const router = Router();

router.get("/:clubId/courts", getCourts);
router.get("/:clubId/courts/availability", getCourtAvailability);

export default router;
