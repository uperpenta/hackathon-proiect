import { Router } from "express";
import { paymentController } from "../controllers/payment.controller.js";

const router = Router();

router.get("/calculate-price", paymentController.calculatePrice);
router.post("/create-intent", paymentController.createPaymentIntent);
router.post("/join/:code", paymentController.joinSplitBooking);

export default router;
