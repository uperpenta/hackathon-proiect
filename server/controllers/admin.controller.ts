import { db } from "../db/index.js";
import { clubAdmins, bookings, courts, clubs } from "../db/schema.js";
import { eq, count, sql } from "drizzle-orm";
import { Request, Response, NextFunction } from "express";

export const getAdminClubs = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const userId = String(req.user.id);

  const result = await db
    .select({
      id: clubs.id,
      name: clubs.name,
      city: clubs.city,
      address: clubs.address,
      latitude: clubs.latitude,
      longitude: clubs.longitude,
      role: clubAdmins.role,
    })
    .from(clubAdmins)
    .innerJoin(clubs, eq(clubAdmins.clubId, clubs.id))
    .where(eq(clubAdmins.userId, userId));

  res.json(result);
};

export const getClubStats = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);

  const stats = await db
    .select({
      courts: count(courts.id),
      bookingsToday: sql<number>`COUNT(${bookings.id})`,
      revenueToday: sql<number>`COALESCE(SUM(${bookings.totalPrice}),0)`,
    })
    .from(courts)
    .leftJoin(bookings, eq(bookings.courtId, courts.id))
    .where(eq(courts.clubId, clubId));

  res.json(stats[0]);
};

export const createCourt = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);

  const { indoor, pricePerHour } = req.body;

  const court = await db
    .insert(courts)
    .values({
      clubId,
      indoor,
      pricePerHour,
    })
    .returning();

  res.json(court[0]);
};
