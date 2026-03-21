import { pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

// ─── Tables ──────────────────────────────────────────
// Add new tables here and export them.
// After adding, run: npm run db:push (to sync to DB)

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Types ───────────────────────────────────────────
// Use these in your route handlers for type safety.

export type User = typeof users.$inferSelect; // what you GET from the db
export type NewUser = typeof users.$inferInsert; // what you INSERT into the db
