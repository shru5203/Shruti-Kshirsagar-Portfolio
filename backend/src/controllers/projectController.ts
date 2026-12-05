import type { Request, Response, NextFunction } from "express";
import * as projectService from "../services/projectService.js";
import { AppError } from "../middleware/errorHandler.js";

export async function getPublicProjects(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const projects = await projectService.listProjects(false);
    res.json(projects);
  } catch (err) {
    next(err);
  }
}

export async function getAllProjectsAdmin(
  _req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const projects = await projectService.listProjects(true);
    res.json(projects);
  } catch (err) {
    next(err);
  }
}

export async function getProjectDetail(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const idOrSlug = String(req.params.id);
    const project = await projectService.getProjectByIdOrSlug(idOrSlug, false);
    res.json(project);
  } catch (err) {
    next(err);
  }
}

export async function createProject(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const created = await projectService.createProject(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
}

export async function updateProject(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid project ID.", 400);
    }
    const updated = await projectService.updateProject(id, req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

export async function removeProject(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError("Invalid project ID.", 400);
    }
    await projectService.deleteProject(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
