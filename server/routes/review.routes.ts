import express from "express";
import { reviewController } from "../controllers/review.controller.js";

const router = express.Router();

router.post("/", reviewController.create);
router.delete("/:id", reviewController.delete);


export default router;