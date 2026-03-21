import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import adminRoutes from "./routes/admin.routes.js";
import clubRoutes from "./routes/club.routes.js";
dotenv.config({ path: "../.env" });

const app = express();
app.use(cors());
app.use(express.json());

app.use(authMiddleware);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/admin", adminRoutes);
app.use("/clubs", clubRoutes);

app.listen(3001, () => console.log("Server on http://localhost:3001"));
