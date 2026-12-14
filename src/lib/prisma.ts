import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function runtimeUrl() {
  if (process.env.VERCEL_ENV !== "production") return undefined;

  for (const source of ["DATABASE_URL", "POSTGRES_PRISMA_URL"] as const) {
    const value = process.env[source];
    if (!value) continue;
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      continue;
    }
    // Only accept HEMT's shared transaction pooler, including the tenant ID.
    if (!["postgres:", "postgresql:"].includes(url.protocol) ||
        url.hostname !== "aws-1-ap-northeast-1.pooler.supabase.com" ||
        url.port !== "6543" || url.pathname !== "/postgres" ||
        url.username !== "postgres.czrujnnqeqyxdtrqobmz" ||
        !url.password || url.hash) continue;

    url.searchParams.set("pgbouncer", "true");
    url.searchParams.set("connection_limit", "1");
    if (!["require", "verify-ca", "verify-full"].includes(url.searchParams.get("sslmode") ?? "")) {
      url.searchParams.set("sslmode", "require");
    }
    console.info("HEMT Prisma", { source, host: url.hostname, port: url.port });
    return url.toString();
  }

  console.warn("HEMT Prisma: no matching transaction pooler. Using existing DATABASE_URL");
  return undefined;
}

const datasourceUrl = runtimeUrl();
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
