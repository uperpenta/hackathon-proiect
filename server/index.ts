import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

import express from "express";
import cors from "cors";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import adminRoutes from "./routes/admin.routes.js";
import clubRoutes from "./routes/club.routes.js";
import { auth } from "./auth.js";
import { toNodeHandler } from "better-auth/node";

const app = express();
app.use(cors());
app.use(express.json());

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(authMiddleware);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/admin", adminRoutes);
app.use("/clubs", clubRoutes);

app.listen(3001, () => console.log("Server on http://localhost:3001"));
