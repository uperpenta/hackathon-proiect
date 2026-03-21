import { Router } from "express";
import { getClubsMap, getClubById } from "../controllers/club.controller.js";
import { reviewController } from "../controllers/review.controller.js";
const router = Router();

router.get("/map", getClubsMap);
router.get("/:clubId", getClubById);
router.get("/:clubId/reviews", reviewController.getClubReviews);
router.get("/:clubId/rating", reviewController.getClubRating);
export default router;
