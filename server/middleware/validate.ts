import { Request, Response, NextFunction } from "express";
import {z } from "zod";

// ============================================
// Usage: router.post("/", validate(createUserSchema), handler)
// If body is invalid, returns 400 with Zod errors.
// If valid, req.body is now typed & safe to use.
// ============================================

export const validate =
  (schema: z.ZodType) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ errors: result.error.flatten().fieldErrors });
      return;
    }
    req.body = result.data;
    next();
  };
