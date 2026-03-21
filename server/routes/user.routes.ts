import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { user as userTable } from "../auth-schema.js";
import { clubAdmins, clubs } from "../db/schema.js";
import { requireAuth } from "../middlewares/requireAuth.js";

const router = Router();

// GET /api/users/me
router.get("/me", requireAuth, async (req, res) => {
  try {
    const userId = req.user!.id;
    console.log("[/me] userId:", userId);

    const [userData] = await db
      .select()
      .from(userTable)
      .where(eq(userTable.id, userId));

    console.log("[/me] userData:", userData);

    if (!userData) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const adminRecord = await db
      .select()
      .from(clubAdmins)
      .where(eq(clubAdmins.userId, userId))
      .then((rows) => rows[0] ?? null);

    console.log("[/me] adminRecord:", adminRecord);

    let clubId: number | null = null;
    if (adminRecord?.role === "owner") {
      const firstClub = await db
        .select({ id: clubs.id })
        .from(clubs)
        .where(eq(clubs.ownerId, userId))
        .then((rows) => rows[0] ?? null);
      clubId = firstClub?.id ?? null;
    }

    console.log("[/me] responding with role:", adminRecord?.role ?? "user", "clubId:", clubId);

    res.json({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      image: userData.image,
      role: adminRecord?.role ?? "user",
      clubId,
    });
  } catch (err) {
    console.error("[/me] error:", err);
    res.status(500).json({ error: String(err) });
  }
});

// GET /api/users
router.get("/", async (_req, res) => {
  const allUsers = await db.select().from(userTable);
  res.json(allUsers);
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  const [found] = await db
    .select()
    .from(userTable)
    .where(eq(userTable.id, req.params.id));

  if (!found) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(found);
});

// PATCH /api/users/:id
router.patch("/:id", async (req, res) => {
  const [updated] = await db
    .update(userTable)
    .set(req.body)
    .where(eq(userTable.id, req.params.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(updated);
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  const [deleted] = await db
    .delete(userTable)
    .where(eq(userTable.id, req.params.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ deleted: true });
});

export default router;
