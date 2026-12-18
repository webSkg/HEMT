import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function getPublishedCauses() {
  await connection();
  try {
    const causes = await prisma.cause.findMany({
      where: { publishStatus: "PUBLISHED", deletedAt: null },
      orderBy: { createdAt: "desc" },
    });
    return await Promise.all(
      causes.map(async (cause) => ({
        ...cause,
        raisedAmount: await getCauseRaisedAmount(cause.id, cause.raisedAmount),
      }))
    );
  } catch (error) {
    console.error("Published causes query failed", {
      code:
        error instanceof Error
          ? ("code" in error && error.code) ||
            ("errorCode" in error && error.errorCode) ||
            error.name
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

export async function getCauseRaisedAmount(causeId: string, baselineAmount: unknown = 0) {
  const baseline = Number(baselineAmount || 0);
  const paid = await prisma.donation.aggregate({
    where: { causeId, status: "PAID", deletedAt: null },
    _sum: { amountPaise: true },
  });
  return baseline + (paid._sum.amountPaise || 0) / 100;
}
