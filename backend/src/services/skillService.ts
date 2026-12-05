import { prisma } from "../config/database.js";

interface SkillPayload {
  name: string;
  category: string;
  sortOrder?: number;
}

export async function listSkills() {
  return prisma.skill.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
}

export async function createSkill(data: SkillPayload) {
  return prisma.skill.create({
    data: {
      name: data.name,
      category: data.category,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function updateSkill(id: number, data: SkillPayload) {
  return prisma.skill.update({
    where: { id },
    data: {
      name: data.name,
      category: data.category,
      sortOrder: data.sortOrder ?? 0,
    },
  });
}

export async function deleteSkill(id: number) {
  await prisma.skill.delete({ where: { id } });
}
