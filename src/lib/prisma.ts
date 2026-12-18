import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function getDatasourceUrl() {
  const connectionStrings = [process.env.DATABASE_URL, process.env.POSTGRES_PRISMA_URL]
    .filter((value): value is string => Boolean(value));

  for (const connectionString of connectionStrings) {
    try {
      const url = new URL(connectionString);
      if (!["postgres:", "postgresql:"].includes(url.protocol)) continue;
      if (url.port === "6543") {
        url.searchParams.set("pgbouncer", "true");
        url.searchParams.set("connection_limit", "1");
        if (!url.searchParams.has("sslmode")) url.searchParams.set("sslmode", "require");
        return url.toString();
      }
    } catch {
      continue;
    }
  }

  return connectionStrings[0] ?? process.env.DIRECT_URL;
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: getDatasourceUrl(),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
