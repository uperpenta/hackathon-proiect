import { Router } from "express";
import {
  getUserBookings,
  getBookingById,
  cancelBooking,
  leaveBooking,
} from "../controllers/booking.controller.js";

const router = Router();

router.get("/my", getUserBookings);
router.get("/:bookingId", getBookingById);
router.post("/:bookingId/cancel", cancelBooking);
router.post("/:bookingId/leave", leaveBooking);

export default router;
