export * from "../auth-schema.js";
import { user } from "../auth-schema.js";
import { relations } from "drizzle-orm";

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

// Platform-level admin role — no club association.
// "owner" can create and manage their own clubs.
// "staff" is a support/ops role with global read access.
export const clubAdmins = pgTable("club_admin", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id),
  role: clubAdminRoleEnum("role").notNull(),
});

export const clubs = pgTable("club", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  ownerId: text("owner_id")
    .notNull()
    .references(() => user.id),
  name: varchar("name", { length: 255 }).notNull(),
  city: varchar("city", { length: 255 }).notNull(),
  address: varchar("address", { length: 500 }).notNull(),
  description: text("description"),

  imageUrl: varchar("image_url", { length: 500 }),

  latitude: decimal("latitude", { precision: 10, scale: 7 }),

  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  basePricePerHour: decimal("base_price_per_hour", {
    precision: 10,
    scale: 2,
  }).notNull(),
});

export const courts = pgTable("court", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  indoor: boolean("indoor").notNull().default(false),
  
});

export const clubPricingRules = pgTable("club_pricing_rule", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  dayOfTheWeek: integer("day_of_the_week").notNull(), // 0 = Sunday, 6 = Saturday
  startHour: integer("start_hour").notNull(),
  endHour: integer("end_hour").notNull(),
  pricePerHour: decimal("price_per_hour", {
    precision: 10,
    scale: 2,
  }).notNull(),
});

export const bookings = pgTable("booking", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  courtId: bigint("court_id", { mode: "number" })
    .notNull()
    .references(() => courts.id),
  createdByUserId: text("created_by_user_id")
    .notNull()
    .references(() => user.id),
  bookingDate: date("booking_date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  status: bookingStatusEnum("status").notNull().default("confirmed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentMode: paymentModeEnum("payment_mode").notNull().default("full"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  joinCode: varchar("join_code", { length: 10 }).unique(),
});

export const courtSlots = pgTable("court_slot", {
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

export const bookingPlayers = pgTable("booking_player", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  bookingId: bigint("booking_id", { mode: "number" })
    .notNull()
    .references(() => bookings.id),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  paymentStatus: bookingPlayerPaymentEnum("payment_status")
    .notNull()
    .default("pending"),
});

export const payments = pgTable("payment", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  bookingId: bigint("booking_id", { mode: "number" })
    .notNull()
    .references(() => bookings.id),
  status: paymentStatusEnum("status").notNull().default("pending"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paymentMethod: paymentMethodEnum("payment_method"),
  currency: varchar("currency", { length: 3 }).notNull().default("RON"),
  paidAt: timestamp("paid_at"),
});

export const reviews = pgTable("review", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  bookingId: bigint("booking_id", { mode: "number" })
    .references(() => bookings.id),
  clubId: bigint("club_id", { mode: "number" })
    .references(() => clubs.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const waitlists = pgTable("waitlist", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id),
  clubId: bigint("club_id", { mode: "number" })
    .notNull()
    .references(() => clubs.id),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  status: waitlistStatusEnum("status").notNull().default("waiting"),
});

// ============================================
// RELATIONS
// ============================================

export const userAppRelations = relations(user, ({ one, many }) => ({
  clubAdmin: one(clubAdmins, {
    fields: [user.id],
    references: [clubAdmins.userId],
  }),
  ownedClubs: many(clubs),
  bookings: many(bookings),
  bookingPlayers: many(bookingPlayers),
  payments: many(payments),
  reviews: many(reviews),
  waitlists: many(waitlists),
}));

export const clubAdminsRelations = relations(clubAdmins, ({ one }) => ({
  user: one(user, { fields: [clubAdmins.userId], references: [user.id] }),
}));

export const clubsRelations = relations(clubs, ({ one, many }) => ({
  owner: one(user, { fields: [clubs.ownerId], references: [user.id] }),
  courts: many(courts),
  waitlists: many(waitlists),
  pricingRules: many(clubPricingRules),
}));

export const courtsRelations = relations(courts, ({ one, many }) => ({
  club: one(clubs, { fields: [courts.clubId], references: [clubs.id] }),
  slots: many(courtSlots),
  bookings: many(bookings),
}));

export const clubPricingRulesRelations = relations(
  clubPricingRules,
  ({ one }) => ({
    club: one(clubs, {
      fields: [clubPricingRules.clubId],
      references: [clubs.id],
    }),
  }),
);

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  court: one(courts, { fields: [bookings.courtId], references: [courts.id] }),
  createdBy: one(user, {
    fields: [bookings.createdByUserId],
    references: [user.id],
  }),
  players: many(bookingPlayers),
  slots: many(courtSlots),
  payments: many(payments),
  reviews: many(reviews),
}));

export const courtSlotsRelations = relations(courtSlots, ({ one }) => ({
  court: one(courts, { fields: [courtSlots.courtId], references: [courts.id] }),
  booking: one(bookings, {
    fields: [courtSlots.bookingId],
    references: [bookings.id],
  }),
}));

export const bookingPlayersRelations = relations(bookingPlayers, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingPlayers.bookingId],
    references: [bookings.id],
  }),
  user: one(user, { fields: [bookingPlayers.userId], references: [user.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(user, { fields: [payments.userId], references: [user.id] }),
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  user: one(user, { fields: [reviews.userId], references: [user.id] }),
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
}));

export const waitlistsRelations = relations(waitlists, ({ one }) => ({
  user: one(user, { fields: [waitlists.userId], references: [user.id] }),
  club: one(clubs, { fields: [waitlists.clubId], references: [clubs.id] }),
}));
