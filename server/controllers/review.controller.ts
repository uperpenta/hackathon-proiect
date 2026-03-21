import { Request, Response } from "express";
import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { reviews, bookingPlayers, bookings, courts } from "../db/schema.js";
import { user } from "../auth-schema.js";

export const reviewController = {
  async create(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      const userId = req.user.id;
      const { bookingId, clubId, rating, comment } = req.body;

      if (!bookingId && !clubId) {
        return res
          .status(400)
          .json({ message: "bookingId or clubId is required" });
      }
      if (rating < 1 || rating > 5) {
        return res
          .status(400)
          .json({ message: "Rating must be between 1 and 5" });
      }

      let resolvedClubId: number | undefined = clubId
        ? Number(clubId)
        : undefined;

      if (bookingId) {
        const booking = await db.query.bookings.findFirst({
          where: eq(bookings.id, Number(bookingId)),
          with: { court: { columns: { clubId: true } } },
        });

        if (!booking) {
          return res.status(404).json({ message: "Booking not found" });
        }

        const isOrganizer = booking.createdByUserId === userId;
        const isPlayer = await db.query.bookingPlayers.findFirst({
          where: and(
            eq(bookingPlayers.bookingId, Number(bookingId)),
            eq(bookingPlayers.userId, userId),
          ),
        });

        if (!isOrganizer && !isPlayer) {
          return res
            .status(403)
            .json({ message: "User did not participate in this booking" });
        }

        resolvedClubId = booking.court.clubId;

        const existingReview = await db.query.reviews.findFirst({
          where: and(
            eq(reviews.bookingId, Number(bookingId)),
            eq(reviews.userId, userId),
          ),
        });
        if (existingReview) {
          return res
            .status(400)
            .json({ message: "Review already exists for this booking" });
        }
      } else {
        const existingReview = await db.query.reviews.findFirst({
          where: and(
            eq(reviews.clubId, Number(clubId)),
            eq(reviews.userId, userId),
          ),
        });
        if (existingReview) {
          return res
            .status(400)
            .json({ message: "You already reviewed this club" });
        }
      }

      const [review] = await db
        .insert(reviews)
        .values({
          userId,
          bookingId: bookingId ? Number(bookingId) : undefined,
          clubId: resolvedClubId,
          rating: Number(rating),
          comment,
        })
        .returning();

      return res.status(201).json(review);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to create review" });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });
      const userId = req.user.id;
      const reviewId = Number(req.params.id);

      const review = await db.query.reviews.findFirst({
        where: eq(reviews.id, reviewId),
      });

      if (!review) {
        return res.status(404).json({ message: "Review not found" });
      }
      if (review.userId !== userId) {
        return res
          .status(403)
          .json({ message: "You cannot delete this review" });
      }

      await db.delete(reviews).where(eq(reviews.id, reviewId));
      return res.json({ message: "Review deleted" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to delete review" });
    }
  },

  async getClubReviews(req: Request, res: Response) {
    try {
      const clubId = Number(req.params.clubId);

      const clubReviews = await db
        .select({
          id: reviews.id,
          rating: reviews.rating,
          comment: reviews.comment,
          createdAt: reviews.createdAt,
          userId: reviews.userId,
          userName: user.name,
        })
        .from(reviews)
        .innerJoin(user, eq(reviews.userId, user.id))
        .leftJoin(bookings, eq(reviews.bookingId, bookings.id))
        .leftJoin(courts, eq(bookings.courtId, courts.id))
        .where(
          sql`(${reviews.clubId} = ${clubId} OR ${courts.clubId} = ${clubId})`,
        );

      return res.json(clubReviews);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to fetch reviews" });
    }
  },

  async getClubRating(req: Request, res: Response) {
    try {
      const clubId = Number(req.params.clubId);

      const [result] = await db
        .select({
          avgRating: sql<number>`avg(${reviews.rating})`,
          totalReviews: sql<number>`count(${reviews.id})`,
        })
        .from(reviews)
        .leftJoin(bookings, eq(reviews.bookingId, bookings.id))
        .leftJoin(courts, eq(bookings.courtId, courts.id))
        .where(
          sql`(${reviews.clubId} = ${clubId} OR ${courts.clubId} = ${clubId})`,
        );

      return res.json(result);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to get club rating" });
    }
  },
};
