import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export interface AuthenticatedRequest extends Request {
  admin?: {
    id: number;
    email: string;
  };
}

interface TokenPayload {
  sub: number;
  email: string;
}

export function signAdminToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

/**
 * Verifies admin JWT from HttpOnly cookie or Authorization Bearer header,
 * and enforces origin check on cookie-authenticated mutations for CSRF protection.
 */
export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const cookieToken = req.cookies?.[env.cookieName] as string | undefined;
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;

  const token = cookieToken || bearerToken;

  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  // CSRF defense for state-changing requests authenticated via cookies
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(req.method);
  if (cookieToken && !bearerToken && isMutation) {
    const origin = req.headers.origin;
    if (origin && !env.allowedOrigins.includes(origin)) {
      res.status(403).json({ error: "Invalid request origin." });
      return;
    }
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as unknown as TokenPayload;
    req.admin = { id: decoded.sub, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session." });
  }
}
