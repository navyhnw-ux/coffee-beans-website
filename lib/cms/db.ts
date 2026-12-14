import { cmsConnection } from "./connection";
import { PrismaClient } from "@prisma/client";

const globalForCms = globalThis as typeof globalThis & { cmsPrisma?: PrismaClient };

export function cmsDb() {
  const datasourceUrl = cmsConnection(process.env);
  if (!datasourceUrl) return null;
  globalForCms.cmsPrisma ??= new PrismaClient({ datasourceUrl });
  return globalForCms.cmsPrisma;
}
