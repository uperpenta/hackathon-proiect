import { Router } from "express";
import { paymentController } from "../controllers/payment.controller.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

router.get("/stripe-revenue", requireAuth, paymentController.getStripeRevenue);
router.get("/availability", paymentController.checkAvailability);
router.get("/calculate-price", paymentController.calculatePrice);
router.post("/create-intent", paymentController.createPaymentIntent);
router.get("/join/:code", paymentController.previewJoinBooking);
router.post("/join/:code", paymentController.joinSplitBooking);

export default router;
