import { Router } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { createUserSchema, updateUserSchema } from "../schemas/user.schema.js";
import { validate } from "../middleware/validate.js";

const router = Router();

// GET /api/users
router.get("/", async (_req, res) => {
  const allUsers = await db.select().from(users);
  res.json(allUsers);
});

// GET /api/users/:id
router.get("/:id", async (req, res) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, Number(req.params.id)));

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

// POST /api/users — body validated by Zod
router.post("/", validate(createUserSchema), async (req, res) => {
  const [user] = await db.insert(users).values(req.body).returning();
  res.status(201).json(user);
});

// PATCH /api/users/:id — partial update
router.patch("/:id", validate(updateUserSchema), async (req, res) => {
  const [user] = await db
    .update(users)
    .set(req.body)
    .where(eq(users.id, Number(req.params.id)))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(user);
});

// DELETE /api/users/:id
router.delete("/:id", async (req, res) => {
  const [user] = await db
    .delete(users)
    .where(eq(users.id, Number(req.params.id)))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({ deleted: true });
});

export default router;
