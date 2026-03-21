import { Request, Response, NextFunction } from "express";
import { auth } from "../auth.js";

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {

  const session = await auth.api.getSession({
    headers: req.headers
  });

  if (session) {
    req.user = session.user;
  }

  next();
};