import { execSync } from "child_process";

/**
 * Prisma postinstall hook for Vercel
 * Generates Prisma Client during build
 */

function main() {
  // Skip during development
  if (process.env.VERCEL !== "1") {
    console.log("Skipping Prisma generate (not Vercel)");
    return;
  }

  console.log("Running Prisma generate for Vercel build...");
  execSync("npx prisma generate", { stdio: "inherit" });
}

main();
