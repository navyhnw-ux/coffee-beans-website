import { PrismaClient } from "@prisma/client";

const globalForCms = globalThis as typeof globalThis & { cmsPrisma?: PrismaClient };

export function cmsDb() {
  const datasourceUrl = process.env.CMS_DATABASE_URL;
  if (!datasourceUrl) return null;
  globalForCms.cmsPrisma ??= new PrismaClient({ datasourceUrl });
  return globalForCms.cmsPrisma;
}
