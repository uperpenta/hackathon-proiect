import { Request, Response } from "express";

export const sendBadRequest = (res: Response, message: string) =>
  res.status(400).json({ error: message });

export const sendNotFound = (res: Response, message: string) =>
  res.status(404).json({ error: message });

export const parseIdParam = (
  req: Request,
  res: Response,
  key = "id"
) => {
  const parsed = Number(req.params[key]);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    sendBadRequest(res, `Invalid ${key}`);
    return null;
  }

  return parsed;
};

export const parseOptionalPositiveInt = (value: unknown) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

export const parseOptionalBoolean = (value: unknown) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (value === true || value === "true") {
    return true;
  }

  if (value === false || value === "false") {
    return false;
  }

  return null;
};

export const isIsoDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

export const isIsoTime = (value: unknown): value is string =>
  typeof value === "string" && /^\d{2}:\d{2}(:\d{2})?$/.test(value);

export const normalizeTime = (value: string) =>
  value.length === 5 ? `${value}:00` : value;

export const parseString = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";
