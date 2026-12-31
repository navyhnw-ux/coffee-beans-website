// Resolve the protected integration variable only for the explicitly bound Neon project.
export function cmsConnection(env: Record<string, string | undefined>) {
  const binding = env.CMS_DATABASE_URL;
  if (!binding?.startsWith("neon:")) return binding;
  if (env.VERCEL_ENV !== "production" || !env.NEON_PROJECT_ID ||
      binding !== "neon:" + env.NEON_PROJECT_ID) return undefined;
  try {
    const url = new URL(env.POSTGRES_PRISMA_URL || "");
    if (!["postgresql:", "postgres:"].includes(url.protocol) ||
        !url.hostname.endsWith(".neon.tech") || url.hostname !== env.PGHOST ||
        !["require", "verify-full"].includes(url.searchParams.get("sslmode") || "")) return undefined;
    return env.POSTGRES_PRISMA_URL;
  } catch {
    return undefined;
  }
}
