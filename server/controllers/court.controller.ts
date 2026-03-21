import { Request, Response } from "express";
import { db } from "../db/index.js";
import { courts, courtSlots } from "../db/schema.js";
import { eq, and, inArray } from "drizzle-orm";

export const getCourts = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  if (isNaN(clubId)) return res.status(400).json({ error: "Invalid clubId" });

  const result = await db
    .select()
    .from(courts)
    .where(eq(courts.clubId, clubId));

  return res.json(result);
};

// Typical operating window used to judge "unavailable" (8 AM – 10 PM = 14 hours)
const OPERATING_HOURS = 14;

export const getCourtAvailability = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  const date = req.query.date as string;

  if (isNaN(clubId)) return res.status(400).json({ error: "Invalid clubId" });
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "date query param required (YYYY-MM-DD)" });
  }

  const clubCourts = await db
    .select({ id: courts.id })
    .from(courts)
    .where(eq(courts.clubId, clubId));

  if (clubCourts.length === 0) return res.json([]);

  const courtIds = clubCourts.map((c) => c.id);

  const bookedSlots = await db
    .select({ courtId: courtSlots.courtId })
    .from(courtSlots)
    .where(
      and(
        inArray(courtSlots.courtId, courtIds),
        eq(courtSlots.date, date),
        inArray(courtSlots.status, ["booked", "blocked"]),
      ),
    );

  const bookedCountById: Record<number, number> = {};
  for (const slot of bookedSlots) {
    bookedCountById[slot.courtId] = (bookedCountById[slot.courtId] ?? 0) + 1;
  }

  const result = courtIds.map((id) => {
    const booked = bookedCountById[id] ?? 0;
    let availability: "available" | "busy" | "unavailable";
    if (booked === 0) {
      availability = "available";
    } else if (booked >= OPERATING_HOURS) {
      availability = "unavailable";
    } else {
      availability = "busy";
    }
    return { courtId: id, bookedHours: booked, availability };
  });

  return res.json(result);
};
