import { prisma } from "@/lib/prisma";

export async function getPublishedCauses() {
  try {
    return await prisma.cause.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getPublishedPrograms() {
  try {
    return await prisma.program.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getPublishedEvents() {
  try {
    return await prisma.event.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { startAt: "asc" },
    });
  } catch {
    return [];
  }
}

export async function getPublishedResources() {
  try {
    return await prisma.resource.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}
