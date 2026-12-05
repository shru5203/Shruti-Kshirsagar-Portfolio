import { prisma } from "../config/database.js";

interface ExperiencePayload {
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  highlights?: string[];
  technologies?: string[];
  sortOrder?: number;
}

export async function listExperiences() {
  const rows = await prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

  return rows.map((row) => ({
    ...row,
    highlights: Array.isArray(row.highlights)
      ? (row.highlights as string[])
      : [],
    technologies: Array.isArray(row.technologies)
      ? (row.technologies as string[])
      : [],
  }));
}

export async function createExperience(data: ExperiencePayload) {
  return prisma.experience.create({
    data: {
      company: data.company,
      position: data.position,
      location: data.location,
      startDate: data.startDate,
      endDate: data.endDate,
      description: data.description,
      highlights: data.highlights ?? [],
      technologies: data.technologies ?? [],
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function updateExperience(id: number, data: ExperiencePayload) {
  return prisma.experience.update({
    where: { id },
    data: {
      company: data.company,
      position: data.position,
      location: data.location,
      startDate: data.startDate,
      endDate: data.endDate,
      description: data.description,
      highlights: data.highlights ?? [],
      technologies: data.technologies ?? [],
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function deleteExperience(id: number) {
  await prisma.experience.delete({ where: { id } });
}
