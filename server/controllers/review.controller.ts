import { Request, Response } from "express";
import { and, eq, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { reviews, bookingPlayers, bookings, courts } from "../db/schema.js";

export const reviewController = {

  async create(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const { bookingId, rating, comment } = req.body;

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          message: "Rating must be between 1 and 5",
        });
      }

      const booking = await db.query.bookings.findFirst({
        where: eq(bookings.id, bookingId),
      });

      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const isOrganizer = booking.createdByUserId === userId;
      const isPlayer = await db.query.bookingPlayers.findFirst({
        where: and(
          eq(bookingPlayers.bookingId, bookingId),
          eq(bookingPlayers.userId, userId),
        ),
      });

      if (!isOrganizer && !isPlayer) {
        return res.status(403).json({
          message: "User did not participate in this booking",
        });
      }

      const existingReview = await db.query.reviews.findFirst({
        where: and(
          eq(reviews.bookingId, bookingId),
          eq(reviews.userId, userId)
        ),
      });

      if (existingReview) {
        return res.status(400).json({
          message: "Review already exists",
        });
      }

      const review = await db
        .insert(reviews)
        .values({
          userId,
          bookingId,
          rating,
          comment,
        })
        .returning();

      return res.status(201).json(review[0]);

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Failed to create review",
      });
    }
  },

  async delete(req: Request, res: Response) {
    try {
      const userId = req.user.id;
      const reviewId = Number(req.params.id);

      const review = await db.query.reviews.findFirst({
        where: eq(reviews.id, reviewId),
      });

      if (!review) {
        return res.status(404).json({
          message: "Review not found",
        });
      }

      if (review.userId !== userId) {
        return res.status(403).json({
          message: "You cannot delete this review",
        });
      }

      await db.delete(reviews).where(eq(reviews.id, reviewId));

      return res.json({
        message: "Review deleted",
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Failed to delete review",
      });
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
        })
        .from(reviews)
        .innerJoin(bookings, eq(reviews.bookingId, bookings.id))
        .innerJoin(courts, eq(bookings.courtId, courts.id))
        .where(eq(courts.clubId, clubId));

      return res.json(clubReviews);

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Failed to fetch reviews",
      });
    }
  },

  async getClubRating(req: Request, res: Response) {
    try {
      const clubId = Number(req.params.clubId);

      const result = await db
        .select({
          avgRating: sql<number>`avg(${reviews.rating})`,
          totalReviews: sql<number>`count(${reviews.id})`,
        })
        .from(reviews)
        .innerJoin(bookings, eq(reviews.bookingId, bookings.id))
        .innerJoin(courts, eq(bookings.courtId, courts.id))
        .where(eq(courts.clubId, clubId));

      return res.json(result[0]);

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "Failed to get club rating",
      });
    }
  },
};