import { prisma } from "../config/database.js";
import { AppError } from "../middleware/errorHandler.js";
import { slugify } from "../utils/slugify.js";

interface ProjectPayload {
  title: string;
  slug?: string;
  summary: string;
  description: string;
  highlights?: string[];
  role: string;
  category: string;
  imageUrl?: string | null;
  githubUrl?: string | null;
  liveUrl?: string | null;
  featured?: boolean;
  published?: boolean;
  sortOrder?: number;
  technologies?: string[];
}

function serializeProject(project: {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string;
  highlights: unknown;
  role: string;
  category: string;
  imageUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  technologies: Array<{
    technology: { id: number; name: string; category: string };
  }>;
}) {
  return {
    ...project,
    highlights: Array.isArray(project.highlights)
      ? (project.highlights as string[])
      : [],
    technologies: project.technologies.map((pt) => pt.technology),
  };
}

export async function listProjects(includeDrafts = false) {
  const rows = await prisma.project.findMany({
    where: includeDrafts ? undefined : { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: {
      technologies: {
        include: { technology: true },
      },
    },
  });

  return rows.map(serializeProject);
}

export async function getProjectByIdOrSlug(
  idOrSlug: string,
  includeDrafts = false
) {
  const numericId = Number(idOrSlug);
  const isNumeric = Number.isInteger(numericId) && String(numericId) === idOrSlug;

  const project = await prisma.project.findFirst({
    where: {
      ...(isNumeric ? { id: numericId } : { slug: idOrSlug }),
      ...(includeDrafts ? {} : { published: true }),
    },
    include: {
      technologies: {
        include: { technology: true },
      },
    },
  });

  if (!project) {
    throw new AppError("Project not found.", 404);
  }

  return serializeProject(project);
}

async function syncProjectTechnologies(projectId: number, techNames: string[]) {
  await prisma.projectTechnology.deleteMany({ where: { projectId } });

  const uniqueNames = Array.from(
    new Set(techNames.map((name) => name.trim()).filter(Boolean))
  );

  for (const name of uniqueNames) {
    const technology = await prisma.technology.upsert({
      where: { name },
      update: {},
      create: { name, category: "Stack" },
    });

    await prisma.projectTechnology.create({
      data: {
        projectId,
        technologyId: technology.id,
      },
    });
  }
}

export async function createProject(data: ProjectPayload) {
  const finalSlug = slugify(data.slug || data.title);
  if (!finalSlug) {
    throw new AppError("Invalid project title or slug.", 400);
  }

  const created = await prisma.project.create({
    data: {
      title: data.title,
      slug: finalSlug,
      summary: data.summary,
      description: data.description,
      highlights: data.highlights ?? [],
      role: data.role,
      category: data.category,
      imageUrl: data.imageUrl ?? null,
      githubUrl: data.githubUrl ?? null,
      liveUrl: data.liveUrl ?? null,
      featured: Boolean(data.featured),
      published: data.published ?? true,
      sortOrder: data.sortOrder ?? 0,
    },
  });

  if (data.technologies?.length) {
    await syncProjectTechnologies(created.id, data.technologies);
  }

  return getProjectByIdOrSlug(String(created.id), true);
}

export async function updateProject(id: number, data: ProjectPayload) {
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError("Project not found.", 404);
  }

  const finalSlug = data.slug ? slugify(data.slug) : existing.slug;

  await prisma.project.update({
    where: { id },
    data: {
      title: data.title,
      slug: finalSlug,
      summary: data.summary,
      description: data.description,
      highlights: data.highlights ?? [],
      role: data.role,
      category: data.category,
      imageUrl: data.imageUrl ?? null,
      githubUrl: data.githubUrl ?? null,
      liveUrl: data.liveUrl ?? null,
      featured: Boolean(data.featured),
      published: data.published ?? true,
      sortOrder: data.sortOrder ?? 0,
    },
  });

  await syncProjectTechnologies(id, data.technologies ?? []);
  return getProjectByIdOrSlug(String(id), true);
}

export async function deleteProject(id: number) {
  await prisma.project.delete({ where: { id } });
}
