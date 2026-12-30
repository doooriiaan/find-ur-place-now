import { PrismaClient } from "@prisma/client";

const configuredUrl = process.env.DATABASE_URL?.trim();
export const databaseEnabled = Boolean(configuredUrl && !configuredUrl.includes("your-project") && !configuredUrl.includes("replace-me"));

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = databaseEnabled
  ? (globalForPrisma.prisma ?? new PrismaClient())
  : null;

if (process.env.NODE_ENV !== "production" && prisma) globalForPrisma.prisma = prisma;
