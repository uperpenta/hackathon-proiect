import { Request, Response, NextFunction } from "express";
import { auth } from "../auth.js";

export const authMiddleware = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  // Allow Bearer token auth for testing (token = session.token from DB)
  const bearerToken = req.headers["authorization"]?.replace("Bearer ", "");
  if (bearerToken) {
    req.headers["cookie"] = `better-auth.session_token=${bearerToken}`;
  }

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
    console.error("[auth] error:", error);
  }

  next();
};