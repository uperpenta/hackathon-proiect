import express from "express";
import cors from "cors";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import adminRoutes from "./routes/admin.routes.js";
import clubRoutes from "./routes/club.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import courtRoutes from "./routes/court.routes.js";
import userRoutes from "./routes/user.routes.js";
// import waitlistRoutes from "./routes/waitlist.routes.js";
import { handleWebhook } from "./controllers/payment.controller.js";

import { auth } from "./auth.js";
import { toNodeHandler } from "better-auth/node";

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Webhook must be before express.json() — Stripe needs the raw body for signature verification
app.post("/payments/webhook", express.raw({ type: "application/json" }), handleWebhook);

app.use(express.json());

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(authMiddleware);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/admin", adminRoutes);
app.use("/clubs", clubRoutes);
app.use("/clubs", courtRoutes);


app.use("/reviews", reviewRoutes);
app.use("/payments", paymentRoutes);
app.use("/bookings", bookingRoutes);
app.use("/api/users", userRoutes);
// app.use("/waitlist", waitlistRoutes);
app.listen(3001, () => console.log("Server on http://localhost:3001"));
