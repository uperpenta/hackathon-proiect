import { Router } from "express";
import { getClubsMap } from "../controllers/club.controller.js";

const router = Router();

router.get("/map", getClubsMap);

export default router;