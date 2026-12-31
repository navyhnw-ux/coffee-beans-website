import { cmsConnection } from "./connection";
const env = { VERCEL_ENV: "production", NEON_PROJECT_ID: "site", CMS_DATABASE_URL: "neon:site",
  PGHOST: "pool.neon.tech", POSTGRES_PRISMA_URL: "postgresql://pool.neon.tech/db?sslmode=require" };
test("only resolves the selected production integration", () => {
  expect(cmsConnection(env)).toBe(env.POSTGRES_PRISMA_URL);
  for (const change of [{ VERCEL_ENV: "preview" }, { NEON_PROJECT_ID: "other" },
    { PGHOST: "other.neon.tech" }, { POSTGRES_PRISMA_URL: "postgresql://pool.neon.tech/db" },
    { POSTGRES_PRISMA_URL: "" }, { CMS_DATABASE_URL: undefined }]) {
    expect(cmsConnection({ ...env, ...change, DATABASE_URL: "unrelated" })).toBeUndefined();
  }
  expect(cmsConnection({ CMS_DATABASE_URL: "postgresql://localhost/site" })).toBe("postgresql://localhost/site");
});
