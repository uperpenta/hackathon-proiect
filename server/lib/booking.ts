import { and, eq, ne } from "drizzle-orm";
import { db } from "../db/index.js";
import {
  bookingPlayers,
  bookings,
  clubAdmins,
  courtPricingRules,
  courtSlots,
  courts,
} from "../db/schema.js";

export const DEFAULT_OPEN_HOUR = 8;
export const DEFAULT_CLOSE_HOUR = 22;

export const parseNumericId = (value: string | number, fieldName = "id") => {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`Invalid ${fieldName}`);
  }

  return parsed;
};

export const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const minutesToTime = (minutes: number) => {
  const normalizedHours = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const normalizedMinutes = (minutes % 60).toString().padStart(2, "0");

  return `${normalizedHours}:${normalizedMinutes}:00`;
};

export const rangesOverlap = (
  startA: string,
  endA: string,
  startB: string,
  endB: string
) => timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(endA) > timeToMinutes(startB);

export const getWeekday = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

export const buildTimeGrid = ({
  startHour = DEFAULT_OPEN_HOUR,
  endHour = DEFAULT_CLOSE_HOUR,
  durationMinutes = 60,
  stepMinutes = 60,
}: {
  startHour?: number;
  endHour?: number;
  durationMinutes?: number;
  stepMinutes?: number;
}) => {
  const slots: Array<{ startTime: string; endTime: string }> = [];

  for (
    let current = startHour * 60;
    current + durationMinutes <= endHour * 60;
    current += stepMinutes
  ) {
    slots.push({
      startTime: minutesToTime(current),
      endTime: minutesToTime(current + durationMinutes),
    });
  }

  return slots;
};

export const calculateBookingPrice = async (
  courtId: number,
  bookingDate: string,
  startTime: string,
  endTime: string
) => {
  const [court] = await db.select().from(courts).where(eq(courts.id, courtId));

  if (!court) {
    return null;
  }

  const basePricePerHour = Number(court.pricePerHour);
  const rules = await db
    .select()
    .from(courtPricingRules)
    .where(
      and(
        eq(courtPricingRules.courtId, courtId),
        eq(courtPricingRules.dayOfTheWeek, getWeekday(bookingDate))
      )
    );

  const startMinutes = timeToMinutes(startTime);
  const endMinutes = timeToMinutes(endTime);
  let total = 0;

  for (let cursor = startMinutes; cursor < endMinutes; cursor += 30) {
    const segmentEnd = Math.min(cursor + 30, endMinutes);
    const overlappingRules = rules.filter(
      (rule) =>
        cursor < rule.endHour * 60 &&
        segmentEnd > rule.startHour * 60
    );
    const multiplier = overlappingRules.length
      ? Math.max(...overlappingRules.map((rule) => Number(rule.multiplier)))
      : 1;

    total += basePricePerHour * ((segmentEnd - cursor) / 60) * multiplier;
  }

  return {
    court,
    totalPrice: Number(total.toFixed(2)),
  };
};

export const getCourtConflicts = async (
  courtId: number,
  bookingDate: string,
  startTime: string,
  endTime: string,
  excludeBookingId?: number
) => {
  const dayBookings = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.courtId, courtId),
        eq(bookings.bookingDate, bookingDate),
        ne(bookings.status, "cancelled")
      )
    );

  const daySlots = await db
    .select()
    .from(courtSlots)
    .where(
      and(eq(courtSlots.courtId, courtId), eq(courtSlots.date, bookingDate))
    );

  const conflictingBooking = dayBookings.find(
    (booking) =>
      booking.id !== excludeBookingId &&
      rangesOverlap(startTime, endTime, booking.startTime, booking.endTime)
  );

  const conflictingSlot = daySlots.find(
    (slot) =>
      slot.bookingId !== excludeBookingId &&
      slot.status !== "available" &&
      rangesOverlap(startTime, endTime, slot.startTime, slot.endTime)
  );

  return {
    conflictingBooking,
    conflictingSlot,
    isAvailable: !conflictingBooking && !conflictingSlot,
  };
};

export const syncBookingSlot = async (
  bookingId: number,
  status: "available" | "booked"
) => {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId));

  if (!booking) {
    return null;
  }

  const [existingSlot] = await db
    .select()
    .from(courtSlots)
    .where(eq(courtSlots.bookingId, bookingId));

  if (existingSlot) {
    const [slot] = await db
      .update(courtSlots)
      .set({
        status,
        bookingId: status === "available" ? null : bookingId,
      })
      .where(eq(courtSlots.id, existingSlot.id))
      .returning();

    return slot;
  }

  if (status === "available") {
    return null;
  }

  const [slot] = await db
    .insert(courtSlots)
    .values({
      courtId: booking.courtId,
      date: booking.bookingDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      status: "booked",
      bookingId,
    })
    .returning();

  return slot;
};

export const buildCourtAvailability = async (
  courtId: number,
  bookingDate: string,
  options?: {
    startHour?: number;
    endHour?: number;
    durationMinutes?: number;
    stepMinutes?: number;
  }
) => {
  const [court] = await db.select().from(courts).where(eq(courts.id, courtId));

  if (!court) {
    return null;
  }

  const dayBookings = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.courtId, courtId),
        eq(bookings.bookingDate, bookingDate),
        ne(bookings.status, "cancelled")
      )
    );

  const daySlots = await db
    .select()
    .from(courtSlots)
    .where(
      and(eq(courtSlots.courtId, courtId), eq(courtSlots.date, bookingDate))
    );

  const grid = buildTimeGrid(options ?? {});
  const availability = await Promise.all(
    grid.map(async (slot) => {
      const conflictingBooking = dayBookings.find((booking) =>
        rangesOverlap(slot.startTime, slot.endTime, booking.startTime, booking.endTime)
      );
      const explicitSlot = daySlots.find((courtSlot) =>
        courtSlot.status !== "available" &&
        rangesOverlap(
          slot.startTime,
          slot.endTime,
          courtSlot.startTime,
          courtSlot.endTime
        )
      );
      const pricing = await calculateBookingPrice(
        courtId,
        bookingDate,
        slot.startTime,
        slot.endTime
      );

      return {
        ...slot,
        status: explicitSlot?.status ?? (conflictingBooking ? "booked" : "available"),
        bookingId: explicitSlot?.bookingId ?? conflictingBooking?.id ?? null,
        price: pricing?.totalPrice ?? null,
      };
    })
  );

  return {
    court: {
      ...court,
      pricePerHour: Number(court.pricePerHour),
    },
    bookingDate,
    availability,
  };
};

export const ensureClubAdmin = async (clubId: number, userId: number) => {
  const [admin] = await db
    .select()
    .from(clubAdmins)
    .where(and(eq(clubAdmins.clubId, clubId), eq(clubAdmins.userId, userId)));

  return admin ?? null;
};

export const ensureBookingPlayers = async (
  bookingId: number,
  createdByUserId: number,
  playerIds: number[]
) => {
  const uniquePlayerIds = [...new Set([createdByUserId, ...playerIds])];

  const existingPlayers = await db
    .select()
    .from(bookingPlayers)
    .where(eq(bookingPlayers.bookingId, bookingId));

  const existingPlayerIds = new Set(existingPlayers.map((player) => player.userId));
  const missingPlayers = uniquePlayerIds.filter((playerId) => !existingPlayerIds.has(playerId));

  if (!missingPlayers.length) {
    return existingPlayers;
  }

  const insertedPlayers = await db
    .insert(bookingPlayers)
    .values(
      missingPlayers.map((userId) => ({
        bookingId,
        userId,
      }))
    )
    .returning();

  return [...existingPlayers, ...insertedPlayers];
};
