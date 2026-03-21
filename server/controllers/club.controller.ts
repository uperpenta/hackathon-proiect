import { Request, Response } from "express";
import { db } from "../db/index.js";
import { clubs } from "../db/schema.js";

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