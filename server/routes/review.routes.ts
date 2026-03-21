import express from "express";
import { reviewController } from "../controllers/review.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = express.Router();

router.get("/clubs/:clubId", reviewController.getClubReviews);
router.get("/clubs/:clubId/rating", reviewController.getClubRating);
router.post("/", requireAuth, reviewController.create);
router.delete("/:id", requireAuth, reviewController.delete);

export default router;
