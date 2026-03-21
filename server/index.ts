import dotenv from "dotenv";
import express from "express";
import cors from "cors";
dotenv.config({ path: "../.env" });

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(3001, () => console.log("Server on http://localhost:3001"));
