import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

import express from "express";
import cors from "cors";
import userRoutes from "./routes/user.routes.js";
import { auth } from "./auth.js";
import { toNodeHandler } from "better-auth/node";

const app = express();
app.use(cors());
app.use(express.json());

app.all("/api/auth/*", toNodeHandler(auth));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/users", userRoutes);

app.listen(3001, () => console.log("Server on http://localhost:3001"));
