import type { Request, Response, NextFunction } from "express";
import * as skillService from "../services/skillService.js";
import { AppError } from "../middleware/errorHandler.js";

export async function getSkills(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await skillService.listSkills();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createSkill(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const created = await skillService.createSkill(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateSkill(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid skill ID.", 400);
    }
    const updated = await skillService.updateSkill(id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function removeSkill(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid skill ID.", 400);
    }
    await skillService.deleteSkill(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
