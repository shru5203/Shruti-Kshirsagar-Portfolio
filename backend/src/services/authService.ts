import bcrypt from "bcryptjs";
import { prisma } from "../config/database.js";
import { AppError } from "../middleware/errorHandler.js";
import { signAdminToken } from "../middleware/auth.js";

export async function authenticateAdmin(email: string, password: string) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) {
    throw new AppError("Invalid email or password.", 401);
  }

  const matches = await bcrypt.compare(password, admin.passwordHash);
  if (!matches) {
    throw new AppError("Invalid email or password.", 401);
  }

  const token = signAdminToken({ sub: admin.id, email: admin.email });
  return {
    token,
    admin: {
      id: admin.id,
      email: admin.email,
    },
  };
}

export async function getAdminStats() {
  const [totalProjects, publishedProjects, totalSkills, totalExperience, unreadMessages, totalMessages] =
    await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { published: true } }),
      prisma.skill.count(),
      prisma.experience.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.contactMessage.count(),
    ]);

  return {
    totalProjects,
    publishedProjects,
    totalSkills,
    totalExperience,
    unreadMessages,
    totalMessages,
  };
}
