import { Request, Response } from "express";
import { db } from "../db/index.js";
import { clubs } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const getClubById = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  if (isNaN(clubId)) return res.status(400).json({ error: "Invalid clubId" });

  try {
    const club = await db.query.clubs.findFirst({
      where: eq(clubs.id, clubId),
    });
    if (!club) return res.status(404).json({ error: "Club not found" });
    res.json(club);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch club" });
  }
};

export const getClubsMap = async (_req: Request, res: Response) => {
  try {
    const result = await db
      .select({
        id: clubs.id,
        name: clubs.name,
        city: clubs.city,
        latitude: clubs.latitude,
        longitude: clubs.longitude
      })
      .from(clubs);

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch clubs" });
  }
};