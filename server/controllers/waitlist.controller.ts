import { Request, Response } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { waitlists } from "../db/schema.js";

export async function joinWaitlist(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const { clubId, date, startTime, endTime } = req.body;

  if (!clubId || !date || !startTime || !endTime) {
    return res.status(400).json({ message: "clubId, date, startTime, endTime are required" });
  }

  const existing = await db.query.waitlists.findFirst({
    where: and(
      eq(waitlists.userId, req.user.id),
      eq(waitlists.clubId, clubId),
      eq(waitlists.date, date),
      eq(waitlists.startTime, startTime),
      eq(waitlists.endTime, endTime),
    ),
  });

  if (existing) {
    return res.status(409).json({ message: "Already on the waitlist for this slot" });
  }

  const [entry] = await db
    .insert(waitlists)
    .values({ userId: req.user.id, clubId, date, startTime, endTime })
    .returning();

  return res.status(201).json(entry);
}

export async function getUserWaitlist(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const entries = await db.query.waitlists.findMany({
    where: eq(waitlists.userId, req.user.id),
    with: { club: true },
  });

  return res.json(entries);
}

export async function leaveWaitlist(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const id = Number(req.params.id);

  const entry = await db.query.waitlists.findFirst({
    where: eq(waitlists.id, id),
  });

  if (!entry) return res.status(404).json({ message: "Waitlist entry not found" });
  if (entry.userId !== req.user.id) return res.status(403).json({ message: "Not your waitlist entry" });

  await db.delete(waitlists).where(eq(waitlists.id, id));

  return res.json({ message: "Removed from waitlist" });
}
