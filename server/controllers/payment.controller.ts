import crypto from "crypto";
import { Request, Response } from "express";
import Stripe from "stripe";
import { eq, and } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  courts,
  courtSlots,
  bookings,
  bookingPlayers,
  payments,
} from "../db/schema.js";
import { calculateBookingPrice } from "../utils/calculatePricing.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const SPLIT_PLAYER_COUNT = 4;

function toTimeStr(hour: number) {
  return `${String(hour).padStart(2, "0")}:00:00`;
}

function dayOfWeek(dateStr: string) {
  return new Date(`${dateStr}T12:00:00`).getDay();
}

function generateJoinCode() {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

async function getCourtWithPricing(courtId: number) {
  return db.query.courts.findFirst({
    where: eq(courts.id, courtId),
    with: { club: { with: { pricingRules: true } } },
  });
}

async function isSlotAvailable(
  courtId: number,
  bookingDate: string,
  startTimeStr: string,
  endTimeStr: string,
) {
  const existingSlots = await db.query.courtSlots.findMany({
    where: and(
      eq(courtSlots.courtId, courtId),
      eq(courtSlots.date, bookingDate),
    ),
  });

  console.log("[isSlotAvailable] checking:", { courtId, bookingDate, startTimeStr, endTimeStr });
  console.log("[isSlotAvailable] existing slots:", JSON.stringify(existingSlots, null, 2));

  const conflict = existingSlots.find(
    (slot) =>
      (slot.status === "booked" || slot.status === "blocked") &&
      slot.startTime < endTimeStr &&
      slot.endTime > startTimeStr,
  );

  if (conflict) {
    console.log("[isSlotAvailable] CONFLICT found:", conflict);
  } else {
    console.log("[isSlotAvailable] no conflict, slot is available");
  }

  return !conflict;
}

function buildSlotValues(
  courtId: number,
  bookingDate: string,
  startHour: number,
  endHour: number,
  bookingId: number,
) {
  const slots = [];
  for (let h = startHour; h < endHour; h++) {
    slots.push({
      courtId,
      date: bookingDate,
      startTime: toTimeStr(h),
      endTime: toTimeStr(h + 1),
      status: "booked" as const,
      bookingId,
    });
  }
  return slots;
}

export const paymentController = {
  async getStripeRevenue(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };

      const now = Math.floor(Date.now() / 1000);
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60;

      const createdFilter: Stripe.RangeQueryParam = {
        gte: startDate ? Math.floor(new Date(startDate).getTime() / 1000) : thirtyDaysAgo,
        lte: endDate ? Math.floor(new Date(`${endDate}T23:59:59`).getTime() / 1000) : now,
      };

      const revenueByDate: Record<string, { revenue: number; bookings: number }> = {};

      let hasMore = true;
      let startingAfter: string | undefined;

      while (hasMore) {
        const list = await stripe.paymentIntents.list({
          limit: 100,
          created: createdFilter,
          ...(startingAfter ? { starting_after: startingAfter } : {}),
        });

        for (const pi of list.data) {
          if (pi.status !== "succeeded") continue;
          const date = new Date(pi.created * 1000).toISOString().split("T")[0];
          if (!revenueByDate[date]) revenueByDate[date] = { revenue: 0, bookings: 0 };
          revenueByDate[date].revenue += pi.amount / 100;
          revenueByDate[date].bookings += 1;
        }

        hasMore = list.has_more;
        if (hasMore && list.data.length > 0) {
          startingAfter = list.data[list.data.length - 1].id;
        }
      }

      const result = Object.entries(revenueByDate)
        .map(([date, { revenue, bookings }]) => ({ date, revenue: parseFloat(revenue.toFixed(2)), bookings }))
        .sort((a, b) => a.date.localeCompare(b.date));

      return res.json(result);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to fetch Stripe revenue" });
    }
  },

  async checkAvailability(req: Request, res: Response) {
    const courtId = Number(req.query.courtId);
    const date = req.query.date as string;
    const startHour = Number(req.query.startHour);
    const endHour = Number(req.query.endHour);

    if (!courtId || !date || isNaN(startHour) || isNaN(endHour)) {
      return res.status(400).json({ message: "courtId, date, startHour, endHour are required" });
    }
    if (startHour >= endHour) {
      return res.status(400).json({ message: "startHour must be before endHour" });
    }

    const available = await isSlotAvailable(courtId, date, toTimeStr(startHour), toTimeStr(endHour));
    return res.json({ available });
  },

  async calculatePrice(req: Request, res: Response) {
    try {
      const courtId = Number(req.query.courtId);
      const date = req.query.date as string;
      const startHour = Number(req.query.startHour);
      const endHour = Number(req.query.endHour);

      if (!courtId || !date || isNaN(startHour) || isNaN(endHour)) {
        return res.status(400).json({ message: "courtId, date, startHour, endHour are required" });
      }
      if (startHour >= endHour) {
        return res.status(400).json({ message: "startHour must be before endHour" });
      }

      const court = await getCourtWithPricing(courtId);
      if (!court) return res.status(404).json({ message: "Court not found" });

      const totalPrice = calculateBookingPrice(
        Number(court.club.basePricePerHour),
        court.club.pricingRules.map((r) => ({
          dayOfTheWeek: r.dayOfTheWeek,
          startHour: r.startHour,
          endHour: r.endHour,
          pricePerHour: Number(r.pricePerHour),
        })),
        dayOfWeek(date),
        startHour,
        endHour,
      );

      return res.json({ totalPrice, currency: "RON" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to calculate price" });
    }
  },

  async createPaymentIntent(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });

      const {
        courtId,
        bookingDate,
        startHour,
        endHour,
        paymentMode = "full",
        paymentMethod = "card",
      } = req.body;

      if (!courtId || !bookingDate || startHour == null || endHour == null) {
        return res.status(400).json({ message: "courtId, bookingDate, startHour, endHour are required" });
      }
      if (startHour >= endHour) {
        return res.status(400).json({ message: "startHour must be before endHour" });
      }
      if (paymentMode === "split" && paymentMethod === "cash") {
        return res.status(400).json({ message: "Split payment requires card" });
      }

      const court = await getCourtWithPricing(courtId);
      if (!court) return res.status(404).json({ message: "Court not found" });

      const startTimeStr = toTimeStr(startHour);
      const endTimeStr = toTimeStr(endHour);

      const available = await isSlotAvailable(courtId, bookingDate, startTimeStr, endTimeStr);
      if (!available) {
        return res.status(409).json({ message: "Court is not available for the selected time" });
      }

      const totalPrice = calculateBookingPrice(
        Number(court.club.basePricePerHour),
        court.club.pricingRules.map((r) => ({
          dayOfTheWeek: r.dayOfTheWeek,
          startHour: r.startHour,
          endHour: r.endHour,
          pricePerHour: Number(r.pricePerHour),
        })),
        dayOfWeek(bookingDate),
        startHour,
        endHour,
      );

      // ── CASH ──────────────────────────────────────────────────────────────
      if (paymentMethod === "cash") {
        const { booking } = await db.transaction(async (tx) => {
          const [booking] = await tx
            .insert(bookings)
            .values({
              courtId,
              createdByUserId: req.user!.id,
              bookingDate,
              startTime: startTimeStr,
              endTime: endTimeStr,
              status: "confirmed",
              paymentMode: "full",
              totalPrice: String(totalPrice),
            })
            .returning();

          await tx.insert(payments).values({
            userId: req.user!.id,
            bookingId: booking.id,
            status: "pending",
            amount: String(totalPrice),
            paymentMethod: "cash",
            currency: "RON",
          });

          await tx.insert(courtSlots).values(
            buildSlotValues(courtId, bookingDate, startHour, endHour, booking.id),
          );

          return { booking };
        });

        return res.status(201).json({
          bookingId: booking.id,
          totalPrice,
          paymentMethod: "cash",
          message: "Booking confirmed. Pay at the club.",
        });
      }

      // ── FULL CARD ──────────────────────────────────────────────────────────
      if (paymentMode === "full") {
        const pi = await stripe.paymentIntents.create({
          amount: Math.round(totalPrice * 100),
          currency: "ron",
          metadata: {
            courtId: String(courtId),
            bookingDate,
            userId: req.user.id,
          },
        });

        const { booking } = await db.transaction(async (tx) => {
          const [booking] = await tx
            .insert(bookings)
            .values({
              courtId,
              createdByUserId: req.user!.id,
              bookingDate,
              startTime: startTimeStr,
              endTime: endTimeStr,
              status: "confirmed",
              paymentMode: "full",
              totalPrice: String(totalPrice),
            })
            .returning();

          await tx.insert(payments).values({
            userId: req.user!.id,
            bookingId: booking.id,
            status: "pending",
            amount: String(totalPrice),
            stripePaymentIntentId: pi.id,
            paymentMethod: "card",
            currency: "RON",
          });

          await tx.insert(courtSlots).values(
            buildSlotValues(courtId, bookingDate, startHour, endHour, booking.id),
          );

          return { booking };
        });

        return res.status(201).json({
          clientSecret: pi.client_secret,
          bookingId: booking.id,
          totalPrice,
          currency: "RON",
        });
      }

      // ── SPLIT CARD (fixed 4 players) ───────────────────────────────────────
      const shareAmount = totalPrice / SPLIT_PLAYER_COUNT;
      const joinCode = generateJoinCode();

      const pi = await stripe.paymentIntents.create({
        amount: Math.round(shareAmount * 100),
        currency: "ron",
        metadata: {
          courtId: String(courtId),
          bookingDate,
          userId: req.user.id,
          paymentMode: "split",
        },
      });

      const { booking } = await db.transaction(async (tx) => {
        const [booking] = await tx
          .insert(bookings)
          .values({
            courtId,
            createdByUserId: req.user!.id,
            bookingDate,
            startTime: startTimeStr,
            endTime: endTimeStr,
            status: "confirmed",
            paymentMode: "split",
            totalPrice: String(totalPrice),
            joinCode,
          })
          .returning();

        await tx.insert(bookingPlayers).values({
          bookingId: booking.id,
          userId: req.user!.id,
          paymentStatus: "pending",
        });

        await tx.insert(payments).values({
          userId: req.user!.id,
          bookingId: booking.id,
          status: "pending",
          amount: String(shareAmount),
          stripePaymentIntentId: pi.id,
          paymentMethod: "card",
          currency: "RON",
        });

        await tx.insert(courtSlots).values(
          buildSlotValues(courtId, bookingDate, startHour, endHour, booking.id),
        );

        return { booking };
      });

      return res.status(201).json({
        clientSecret: pi.client_secret,
        bookingId: booking.id,
        joinCode,
        shareAmount,
        totalPrice,
        currency: "RON",
        spotsLeft: SPLIT_PLAYER_COUNT - 1,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to create payment intent" });
    }
  },

  async previewJoinBooking(req: Request, res: Response) {
    const code = req.params.code as string;

    const booking = await db.query.bookings.findFirst({
      where: eq(bookings.joinCode, code),
      with: {
        players: true,
        court: { with: { club: { columns: { id: true, name: true, city: true, address: true } } } },
      },
    });

    if (!booking) return res.status(404).json({ message: "Invalid join code" });
    if (booking.paymentMode !== "split") {
      return res.status(400).json({ message: "This booking does not use split payment" });
    }
    if (booking.players.length >= SPLIT_PLAYER_COUNT) {
      return res.status(409).json({ message: "This booking is already full" });
    }

    const shareAmount = Number(booking.totalPrice) / SPLIT_PLAYER_COUNT;

    return res.json({
      bookingId: booking.id,
      bookingDate: booking.bookingDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      totalPrice: Number(booking.totalPrice),
      shareAmount,
      currency: "RON",
      spotsLeft: SPLIT_PLAYER_COUNT - booking.players.length,
      court: booking.court,
    });
  },

  async joinSplitBooking(req: Request, res: Response) {
    try {
      if (!req.user) return res.status(401).json({ message: "Unauthorized" });

      const code = req.params.code as string;

      const booking = await db.query.bookings.findFirst({
        where: eq(bookings.joinCode, code),
        with: { players: true },
      });

      if (!booking) return res.status(404).json({ message: "Invalid join code" });
      if (booking.paymentMode !== "split") {
        return res.status(400).json({ message: "This booking does not use split payment" });
      }
      if (booking.players.length >= SPLIT_PLAYER_COUNT) {
        return res.status(409).json({ message: "This booking is already full" });
      }

      const alreadyJoined = booking.players.some((p) => p.userId === req.user!.id);
      if (alreadyJoined) {
        return res.status(409).json({ message: "You have already joined this booking" });
      }

      const shareAmount = Number(booking.totalPrice) / SPLIT_PLAYER_COUNT;

      const pi = await stripe.paymentIntents.create({
        amount: Math.round(shareAmount * 100),
        currency: "ron",
        metadata: {
          bookingId: String(booking.id),
          userId: req.user.id,
          paymentMode: "split",
        },
      });

      await db.transaction(async (tx) => {
        await tx.insert(bookingPlayers).values({
          bookingId: booking.id,
          userId: req.user!.id,
          paymentStatus: "pending",
        });

        await tx.insert(payments).values({
          userId: req.user!.id,
          bookingId: booking.id,
          status: "pending",
          amount: String(shareAmount),
          stripePaymentIntentId: pi.id,
          paymentMethod: "card",
          currency: "RON",
        });
      });

      return res.json({
        clientSecret: pi.client_secret,
        bookingId: booking.id,
        shareAmount,
        currency: "RON",
        spotsLeft: SPLIT_PLAYER_COUNT - booking.players.length - 1,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Failed to join booking" });
    }
  },
};

export async function handleWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"] as string;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return res.status(400).json({ message: "Invalid webhook signature" });
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const [payment] = await db
          .update(payments)
          .set({ status: "paid", paidAt: new Date() })
          .where(eq(payments.stripePaymentIntentId, pi.id))
          .returning();

        if (payment) {
          const booking = await db.query.bookings.findFirst({
            where: eq(bookings.id, payment.bookingId),
          });
          if (booking?.paymentMode === "split") {
            await db
              .update(bookingPlayers)
              .set({ paymentStatus: "paid" })
              .where(
                and(
                  eq(bookingPlayers.bookingId, payment.bookingId),
                  eq(bookingPlayers.userId, payment.userId),
                ),
              );
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const [payment] = await db
          .update(payments)
          .set({ status: "failed" })
          .where(eq(payments.stripePaymentIntentId, pi.id))
          .returning();

        // Only cancel the whole booking if the organizer's payment failed
        // (split players failing doesn't cancel the booking — real-life dispute)
        if (payment) {
          const booking = await db.query.bookings.findFirst({
            where: eq(bookings.id, payment.bookingId),
          });
          if (booking?.createdByUserId === payment.userId) {
            await db
              .update(bookings)
              .set({ status: "cancelled" })
              .where(eq(bookings.id, payment.bookingId));
            await db
              .update(courtSlots)
              .set({ status: "available", bookingId: null })
              .where(eq(courtSlots.bookingId, payment.bookingId));
          }
        }
        break;
      }
    }

    return res.json({ received: true });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return res.status(500).json({ message: "Webhook processing failed" });
  }
}
