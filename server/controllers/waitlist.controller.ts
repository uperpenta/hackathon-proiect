// import { Request, Response } from "express";
// import { db } from "../db/index.js";
// import { user, waitlists, courts, courtSlots, clubs } from "../db/schema.js";
// import { and, eq, gte, inArray, lte } from "drizzle-orm";
// import { sendWaitlistEmail } from "../utils/transporterMail.js";

// // ─────────────────────────────────────────────
// // Exported utility — called by booking.service
// // when a booking is cancelled to notify waitlist
// // ─────────────────────────────────────────────

// export async function notifyWaitlist(
//   clubId: number,
//   date: string,
//   startTime: string,
//   endTime: string,
// ) {
//   const entries = await db
//     .select({
//       id: waitlists.id,
//       userId: waitlists.userId,
//       startTime: waitlists.startTime,
//       endTime: waitlists.endTime,
//     })
//     .from(waitlists)
//     .where(
//       and(
//         eq(waitlists.clubId, clubId),
//         eq(waitlists.date, date),
//         eq(waitlists.status, "waiting"),
//         lte(waitlists.startTime, endTime),
//         gte(waitlists.endTime, startTime),
//       ),
//     );

//   if (entries.length === 0) return;

//   await db
//     .update(waitlists)
//     .set({ status: "notified" })
//     .where(
//       inArray(
//         waitlists.id,
//         entries.map((e) => e.id),
//       ),
//     );

//   const [club] = await db
//     .select({ name: clubs.name })
//     .from(clubs)
//     .where(eq(clubs.id, clubId))
//     .limit(1);

//   for (const entry of entries) {
//     const [u] = await db
//       .select({ email: user.email, name: user.name })
//       .from(user)
//       .where(eq(user.id, entry.userId))
//       .limit(1);

//     if (!u?.email) continue;

//     await sendWaitlistEmail({
//       toEmail: u.email,
//       toName: u.name ?? "Jucător",
//       clubName: club?.name ?? "club",
//       date,
//       startTime: entry.startTime,
//       endTime: entry.endTime,
//       waitlistId: entry.id,
//     }).catch((err) =>
//       console.error(`[Waitlist] Email failed for ${u.email}:`, err),
//     );
//   }
// }

// // ─────────────────────────────────────────────
// // Controller
// // ─────────────────────────────────────────────

// export const waitlistController = {
//   // POST /waitlist
//   // Body: { clubId, date, startTime, endTime }
//   async join(req: Request, res: Response) {
//     const userId = (req as any).user?.id;
//     if (!userId) return res.status(401).json({ error: "Unauthorized" });

//     const { clubId, date, startTime, endTime } = req.body;

//     if (!clubId || !date || !startTime || !endTime) {
//       return res.status(400).json({
//         error: "clubId, date, startTime, endTime sunt obligatorii",
//       });
//     }

//     const [existing] = await db
//       .select()
//       .from(waitlists)
//       .where(
//         and(
//           eq(waitlists.userId, userId),
//           eq(waitlists.clubId, clubId),
//           eq(waitlists.date, date),
//           eq(waitlists.startTime, startTime),
//           eq(waitlists.endTime, endTime),
//           eq(waitlists.status, "waiting"),
//         ),
//       )
//       .limit(1);

//     if (existing) {
//       return res.status(409).json({
//         error: "Ești deja pe lista de așteptare pentru acest interval",
//       });
//     }

//     const [entry] = await db
//       .insert(waitlists)
//       .values({ userId, clubId, date, startTime, endTime, status: "waiting" })
//       .returning();

//     return res.status(201).json(entry);
//   },

//   // DELETE /waitlist/:waitlistId
//   async delete(req: Request, res: Response) {
//     const userId = (req as any).user?.id;
//     if (!userId) return res.status(401).json({ error: "Unauthorized" });

//     const waitlistId = parseInt(req.params.waitlistId as string, 10);

//     const [entry] = await db
//       .select()
//       .from(waitlists)
//       .where(eq(waitlists.id, waitlistId))
//       .limit(1);

//     if (!entry)
//       return res.status(404).json({ error: "Waitlist entry not found" });
//     if (entry.userId !== userId)
//       return res.status(403).json({ error: "Forbidden" });

//     await db.delete(waitlists).where(eq(waitlists.id, waitlistId));
//     return res.json({ success: true });
//   },

//   // POST /waitlist/:waitlistId/accept
//   // User apasă "Rezervă acum" din email → găsim primul teren liber și creăm booking
//   async acceptFromWaitlist(req: Request, res: Response) {
//     const userId = (req as any).user?.id;
//     if (!userId) return res.status(401).json({ error: "Unauthorized" });

//     const waitlistId = parseInt(req.params.waitlistId as string, 10);

//     const [entry] = await db
//       .select()
//       .from(waitlists)
//       .where(eq(waitlists.id, waitlistId))
//       .limit(1);

//     if (!entry)
//       return res.status(404).json({ error: "Waitlist entry not found" });
//     if (entry.userId !== userId)
//       return res.status(403).json({ error: "Forbidden" });
//     if (entry.status !== "notified") {
//       return res
//         .status(409)
//         .json({ error: "Acest loc nu mai este disponibil" });
//     }

//     const clubCourts = await db
//       .select({ id: courts.id })
//       .from(courts)
//       .where(eq(courts.clubId, entry.clubId));

//     let availableCourtId: number | null = null;

//     for (const court of clubCourts) {
//       const slots = await db
//         .select()
//         .from(courtSlots)
//         .where(
//           and(
//             eq(courtSlots.courtId, court.id),
//             eq(courtSlots.date, entry.date),
//             gte(courtSlots.startTime, entry.startTime),
//             lte(courtSlots.endTime, entry.endTime),
//           ),
//         );

//       if (slots.length > 0 && slots.every((s) => s.status === "available")) {
//         availableCourtId = court.id;
//         break;
//       }
//     }

//     if (!availableCourtId) {
//       await db
//         .update(waitlists)
//         .set({ status: "expired" })
//         .where(eq(waitlists.id, waitlistId));

//       return res.status(409).json({
//         error:
//           "Ne pare rău, locul a fost ocupat de altcineva. Poți să te înscrii din nou pe lista de așteptare.",
//       });
//     }

//     // Dynamic import to avoid circular dep: waitlist.controller → booking.service → waitlist.controller
//     const { createBooking } = await import("../controllers/payment.controller.js");

//     const result = await createBooking({
//       courtId: availableCourtId,
//       createdByUserId: userId,
//       bookingDate: entry.date,
//       startTime: entry.startTime,
//       endTime: entry.endTime,
//       paymentMode: "full",
//     });

//     await db.delete(waitlists).where(eq(waitlists.id, waitlistId));

//     return res.status(201).json(result);
//   },
// };
