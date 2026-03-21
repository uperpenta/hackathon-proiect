import { Request, Response } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db } from "../db/index.js";
import { bookings, bookingPlayers, courtSlots, payments } from "../db/schema.js";

export async function getUserBookings(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const clubColumns = { id: true, name: true, city: true, address: true, basePricePerHour: true } as const;

  // Bookings the user created
  const createdBookings = await db.query.bookings.findMany({
    where: eq(bookings.createdByUserId, req.user.id),
    with: { court: { with: { club: { columns: clubColumns } } }, players: true },
    orderBy: [desc(bookings.createdAt)],
  });

  // Bookings the user joined as a player (split bookings via join code)
  const joinedPlayers = await db.query.bookingPlayers.findMany({
    where: eq(bookingPlayers.userId, req.user.id),
    with: {
      booking: {
        with: { court: { with: { club: { columns: clubColumns } } }, players: true },
      },
    },
  });

  const joinedBookings = joinedPlayers
    .map((p) => p.booking)
    .filter((b) => b.createdByUserId !== req.user!.id); // exclude own bookings already in createdBookings

  // Merge and sort by createdAt
  const all = [...createdBookings, ...joinedBookings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return res.json(all);
}

export async function getBookingById(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const bookingId = Number(req.params.bookingId);

  const clubColumns = { id: true, name: true, city: true, address: true, basePricePerHour: true } as const;
  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, bookingId),
    with: { court: { with: { club: { columns: clubColumns } } } },
  });

  if (!booking) return res.status(404).json({ message: "Booking not found" });

  const players = await db
    .select({
      userId: bookingPlayers.userId,
      paymentStatus: bookingPlayers.paymentStatus,
      amount: payments.amount,
      paidAt: payments.paidAt,
    })
    .from(bookingPlayers)
    .leftJoin(
      payments,
      and(
        eq(payments.bookingId, bookingId),
        eq(payments.userId, bookingPlayers.userId),
      ),
    )
    .where(eq(bookingPlayers.bookingId, bookingId));

  return res.json({ ...booking, players });
}

export async function cancelBooking(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const bookingId = Number(req.params.bookingId);

  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, bookingId),
  });

  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.createdByUserId !== req.user.id) {
    return res.status(403).json({ message: "Only the organizer can cancel this booking" });
  }
  if (booking.status === "cancelled") {
    return res.status(409).json({ message: "Booking is already cancelled" });
  }

  await db.transaction(async (tx) => {
    await tx
      .update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.id, bookingId));

    await tx
      .update(courtSlots)
      .set({ status: "available", bookingId: null })
      .where(eq(courtSlots.bookingId, bookingId));
  });

  return res.json({ message: "Booking cancelled" });
}

export async function leaveBooking(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ message: "Unauthorized" });

  const bookingId = Number(req.params.bookingId);

  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, bookingId),
  });

  if (!booking) return res.status(404).json({ message: "Booking not found" });
  if (booking.createdByUserId === req.user.id) {
    return res.status(400).json({ message: "Organizer cannot leave — cancel the booking instead" });
  }
  if (booking.paymentMode !== "split") {
    return res.status(400).json({ message: "Only split bookings can be left" });
  }

  const player = await db.query.bookingPlayers.findFirst({
    where: and(
      eq(bookingPlayers.bookingId, bookingId),
      eq(bookingPlayers.userId, req.user.id),
    ),
  });

  if (!player) return res.status(404).json({ message: "You are not part of this booking" });

  await db
    .delete(bookingPlayers)
    .where(
      and(
        eq(bookingPlayers.bookingId, bookingId),
        eq(bookingPlayers.userId, req.user.id),
      ),
    );

  return res.json({ message: "You have left the booking" });
}
