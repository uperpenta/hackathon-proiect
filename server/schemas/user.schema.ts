import { z } from "zod";

// ============================================
// ZOD SCHEMAS = request validation
// Drizzle = what the DB looks like
// Zod    = what the API accepts
// They're separate on purpose — you don't
// want clients sending "id" or "createdAt".
// ============================================

export const createUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string(),
  role: z.enum(["user", "admin"]).default("user"),
});

export const updateUserSchema = createUserSchema.partial();
// .partial() makes all fields optional — perfect for PATCH

// Infer types from schemas so you don't duplicate them
export type CreateUser = z.infer<typeof createUserSchema>;
export type UpdateUser = z.infer<typeof updateUserSchema>;
