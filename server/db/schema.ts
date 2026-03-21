export * from "../auth-schema.js";

import {
  pgTable,
  bigint,
  varchar,
  text,
  boolean,
  decimal,
  integer,
  date,
  time,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

// ============================================
// ENUMS
// ============================================

export const clubAdminRoleEnum = pgEnum("club_admin_role", ["owner", "staff"]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "confirmed",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const paymentMethodEnum = pgEnum("payment_method", ["card", "cash"]);

export const paymentModeEnum = pgEnum("payment_mode", ["full", "split"]);

export const courtSlotStatusEnum = pgEnum("court_slot_status", [
  "available",
  "booked",
  "blocked",
]);

export const waitlistStatusEnum = pgEnum("waitlist_status", [
  "waiting",
  "notified",
  "expired",
]);

export const bookingPlayerPaymentEnum = pgEnum("booking_player_payment", [
  "pending",
  "paid",
  "declined",
]);

// ============================================
// TABLES
// ============================================

export const users = pgTable("users", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  googleId: varchar("google_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const clubs = pgTable("clubs", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 255 }).notNull(),
  city: varchar("city", { length: 255 }).notNull(),
  address: varchar("address", { length: 500 }).notNull(),
  description: text("description"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
});

export const clubAdmins = pgTable("club_admins", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  role: clubAdminRoleEnum("role").notNull(),
});

export const courts = pgTable("courts", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  indoor: boolean("indoor").notNull().default(false),
  pricePerHour: decimal("price_per_hour", {
    precision: 10,
    scale: 2,
  }).notNull(),
});

export const courtPricingRules = pgTable("court_pricing_rules", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  courtId: bigint("court_id", { mode: "number" })
    .notNull()
    .references(() => courts.id),
  dayOfTheWeek: integer("day_of_the_week").notNull(), // 0 = Sunday, 6 = Saturday
  startHour: integer("start_hour").notNull(),
  endHour: integer("end_hour").notNull(),
  multiplier: decimal("multiplier", { precision: 4, scale: 2 }).notNull(),
});

export const bookings = pgTable("bookings", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  courtId: bigint("court_id", { mode: "number" })
    .notNull()
    .references(() => courts.id),
  createdByUserId: bigint("created_by_user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  bookingDate: date("booking_date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  status: bookingStatusEnum("status").notNull().default("confirmed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentMode: paymentModeEnum("payment_mode").notNull().default("full"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
});

export const courtSlots = pgTable("court_slots", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  courtId: bigint("court_id", { mode: "number" })
    .notNull()
    .references(() => courts.id),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  status: courtSlotStatusEnum("status").notNull().default("available"),
  bookingId: bigint("booking_id", { mode: "number" }).references(
    () => bookings.id,
  ),
});

export const bookingPlayers = pgTable("booking_players", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  bookingId: bigint("booking_id", { mode: "number" })
    .notNull()
    .references(() => bookings.id),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  paymentStatus: bookingPlayerPaymentEnum("payment_status")
    .notNull()
    .default("pending"),
});

export const payments = pgTable("payments", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  bookingId: bigint("booking_id", { mode: "number" })
    .notNull()
    .references(() => bookings.id),
  status: paymentStatusEnum("status").notNull().default("pending"),
  amount: decimal("amount", { precision: 2, scale: 2 }).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentMethod: paymentMethodEnum("payment_method"),
  currency: varchar("currency", { length: 3 }).notNull().default("RON"),
  paidAt: timestamp("paid_at"),
});

export const reviews = pgTable("reviews", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  bookingId: bigint("booking_id", { mode: "number" })
    .notNull()
    .references(() => bookings.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const waitlists = pgTable("waitlists", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: bigint("user_id", { mode: "number" })
    .notNull()
    .references(() => users.id),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  status: waitlistStatusEnum("status").notNull().default("waiting"),
});
