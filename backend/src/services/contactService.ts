import { prisma } from "../config/database.js";

interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export async function saveContactMessage(data: ContactPayload) {
  return prisma.contactMessage.create({
    data: {
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
    },
  });
}

export async function listContactMessages() {
  return prisma.contactMessage.findMany({
    orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
  });
}

export async function markMessageRead(id: number, isRead: boolean) {
  return prisma.contactMessage.update({
    where: { id },
    data: { isRead },
  });
}

export async function deleteContactMessage(id: number) {
  await prisma.contactMessage.delete({ where: { id } });
}
