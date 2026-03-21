import { db } from "../db/index.js";
import { clubs, clubAdmins } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { Request, Response, NextFunction } from "express";

export const requireClubAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const clubId = Number(req.params.clubId);

  const club = await db.query.clubs.findFirst({
    where: eq(clubs.id, clubId),
  });

  if (!club) {
    return res.status(404).json({ error: "Club not found" });
  }

  // Club owner always has access
  if (club.ownerId === req.user.id) {
    return next();
  }

  // Global platform staff also have access
  const platformAdmin = await db.query.clubAdmins.findFirst({
    where: eq(clubAdmins.userId, req.user.id),
  });

  if (platformAdmin) {
    return next();
  }

  return res.status(403).json({ error: "Not authorized for this club" });
};
