import type { Request, Response, NextFunction } from "express";
import * as experienceService from "../services/experienceService.js";
import { AppError } from "../middleware/errorHandler.js";

export async function getExperiences(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const data = await experienceService.listExperiences();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createExperience(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const created = await experienceService.createExperience(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateExperience(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid experience ID.", 400);
    }
    const updated = await experienceService.updateExperience(id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function removeExperience(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid experience ID.", 400);
    }
    await experienceService.deleteExperience(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
