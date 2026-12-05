import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";
import * as authService from "../services/authService.js";

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await authService.authenticateAdmin(email, password);

    res.cookie(env.cookieName, result.token, {
      httpOnly: true,
      secure: env.isProd,
      sameSite: env.isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.json({
      admin: result.admin,
      token: result.token,
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? "none" : "lax",
    path: "/",
  });
  res.json({ message: "Logged out successfully." });
}

export function me(req: AuthenticatedRequest, res: Response) {
  res.json({ admin: req.admin });
}

export async function stats(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await authService.getAdminStats();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
