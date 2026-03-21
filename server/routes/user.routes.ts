import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { user as userTable } from "../auth-schema.js";

const router = Router();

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
