import { db } from "../db/index.js";
import { clubs, courts, bookings, clubPricingRules } from "../db/schema.js";
import { eq, count, sql, and } from "drizzle-orm";
import { Request, Response } from "express";

export const createClub = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });

  const { name, city, address, description, latitude, longitude, basePricePerHour } = req.body;

  if (!name || !city || !address || !basePricePerHour) {
    return res.status(400).json({ error: "name, city, address, basePricePerHour are required" });
  }

  const [club] = await db
    .insert(clubs)
    .values({ ownerId: req.user.id, name, city, address, description, latitude, longitude, basePricePerHour })
    .returning();

  return res.status(201).json(club);
};

export const getAdminClubs = async (req: Request, res: Response) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });

  const result = await db.query.clubs.findMany({
    where: eq(clubs.ownerId, req.user.id),
    with: { courts: true, pricingRules: true },
  });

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

export const getPricingRules = async (req: Request, res: Response) => {
  const clubId = Number(req.params.clubId);
  const rules = await db
    .select()
    .from(clubPricingRules)
    .where(eq(clubPricingRules.clubId, clubId));
  return res.json(rules);
};

export const deletePricingRule = async (req: Request, res: Response) => {
  const ruleId = Number(req.params.ruleId);
  await db.delete(clubPricingRules).where(eq(clubPricingRules.id, ruleId));
  return res.status(204).send();
};
