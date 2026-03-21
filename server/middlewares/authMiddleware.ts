import { Request, Response, NextFunction } from "express";
import { auth } from "../auth.js";

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const session = await auth.api.getSession({
      headers: new Headers(req.headers as any),
    });

    if (session?.user) {
      req.user = {
        id: session.user.id,
        email: session.user.email,
      };
    }
  } catch (error) {
    console.error("Auth middleware error:", error);
  }

  next();
};