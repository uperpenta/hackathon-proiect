import { db } from "../db/index.js";
import { clubAdmins } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { Request, Response, NextFunction } from "express";

export const requireClubAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const userId = String(req.user.id);
  const clubId = Number(req.params.clubId);

  const admin = await db
    .select()
    .from(clubAdmins)
    .where(and(eq(clubAdmins.userId, userId), eq(clubAdmins.clubId, clubId)));

  if (!admin.length) {
    return res.status(403).json({ error: "Not a club admin" });
  }

  next();
};
