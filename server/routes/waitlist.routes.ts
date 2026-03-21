import { Router } from "express";import { Router } from "express";

export default router;router.post("/notify", notifyWaitlist);router.delete("/:id", leaveWaitlist);router.get("/my", getUserWaitlist);router.post("/", joinWaitlist);const router = Router();} from "../controllers/waitlist.controller.js";  notifyWaitlist,  leaveWaitlist,  getUserWaitlist,  joinWaitlist,import {import {
  joinWaitlist,
  getUserWaitlist,
  leaveWaitlist,
} from "../controllers/waitlist.controller.js";

const router = Router();

router.post("/", joinWaitlist);
router.get("/my", getUserWaitlist);
router.delete("/:id", leaveWaitlist);

export default router;
