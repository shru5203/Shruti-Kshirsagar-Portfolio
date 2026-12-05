import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";

export class AppError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ error: "API route not found." });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  const prismaErr = err as { code?: string; message?: string };
  if (prismaErr?.code === "P2002") {
    res.status(409).json({ error: "A record with this unique value already exists." });
    return;
  }
  if (prismaErr?.code === "P2025") {
    res.status(404).json({ error: "Requested record was not found." });
    return;
  }

  console.error("Unhandled server error:", err);
  res.status(500).json({
    error: env.isProd
      ? "Internal server error."
      : prismaErr?.message || "Internal server error.",
  });
}
