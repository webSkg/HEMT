import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function getPublishedCauses() {
  await connection();
  try {
    return await prisma.cause.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Published causes query failed", {
      code: error instanceof Error
        ? ("code" in error && error.code) || ("errorCode" in error && error.errorCode) || error.name
        : "unknown",
    });
    return null;
  }
}

export async function getPublishedPrograms() {
  await connection();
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
  await connection();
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
  await connection();
  try {
    return await prisma.resource.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}
