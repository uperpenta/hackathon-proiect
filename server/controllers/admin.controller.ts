import { db } from "../db/index.js";
import { clubAdmins, bookings, courts, clubs, clubPricingRules } from "../db/schema.js";
import { eq, count, sql } from "drizzle-orm";
import { Request, Response } from "express";

export const createClub = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });

  const { name, city, address, description, latitude, longitude, basePricePerHour } = req.body;

  if (!name || !city || !address || !basePricePerHour) {
    return res.status(400).json({ error: "name, city, address, basePricePerHour are required" });
  }

  const [club] = await db.transaction(async (tx) => {
    const [club] = await tx
      .insert(clubs)
      .values({ name, city, address, description, latitude, longitude, basePricePerHour })
      .returning();

    await tx.insert(clubAdmins).values({
      userId: req.user!.id,
      clubId: club.id,
      role: "owner",
    });

    return [club];
  });

  return res.status(201).json(club);
};

export const getAdminClubs = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });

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
    .where(eq(clubAdmins.userId, req.user.id));

  return res.json(result);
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

  return res.json(stats[0]);
};

export const createCourt = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  const { indoor = false } = req.body;

  const [court] = await db
    .insert(courts)
    .values({ clubId, indoor })
    .returning();

  return res.status(201).json(court);
};

export const addPricingRule = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  const { dayOfTheWeek, startHour, endHour, pricePerHour } = req.body;

  if (dayOfTheWeek == null || startHour == null || endHour == null || !pricePerHour) {
    return res.status(400).json({ error: "dayOfTheWeek, startHour, endHour, pricePerHour are required" });
  }

  const [rule] = await db
    .insert(clubPricingRules)
    .values({ clubId, dayOfTheWeek, startHour, endHour, pricePerHour })
    .returning();

  return res.status(201).json(rule);
};
