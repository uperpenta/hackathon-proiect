import { Router } from "express";
import { Router } from "express";

export default router;
router.get("/:clubId/availability", getCourtAvailability);
router.get("/:clubId/courts", getCourts);
const router = Router();
import {
  getCourts,
  getCourtAvailability,
} from "../controllers/court.controller.js";
import {
  getCourts,
  getCourtAvailability,
} from "../controllers/court.controller.js";

const router = Router();

router.get("/:clubId/courts", getCourts);
router.get("/:clubId/courts/availability", getCourtAvailability);

export default router;
