import bcrypt from "bcryptjs";
import { z } from "zod";
import { cmsDb } from "../lib/cms/db";

async function main() {
  const db = cmsDb();
  if (!db) throw new Error("Set CMS_DATABASE_URL to the dedicated CMS database.");
  try {
    const email = z.email().parse(process.argv[2]?.trim().toLowerCase());
    const role = z.enum(["editor", "publisher"]).parse(process.argv[3]);
    if (process.stdin.isTTY) throw new Error("Pipe the password from a secure prompt.");
    let password = "";
    for await (const chunk of process.stdin.setEncoding("utf8")) {
      password += chunk;
      if (Buffer.byteLength(password) > 74) throw new Error("Password exceeds the maximum size.");
    }
    password = password.replace(/\r?\n$/, "");
    if (password.length < 14 || Buffer.byteLength(password) > 72) {
      throw new Error("Use at least 14 characters and at most 72 UTF-8 bytes.");
    }
    const result = await db.cmsEditor.create({
      data: { email, role, passwordHash: await bcrypt.hash(password, 12) },
      select: { email: true, role: true },
    });
    console.log(`Created ${result.role} ${result.email}.`);
  } finally {
    await db.$disconnect();
  }
}
main().catch(error => {
  console.error(error.code === "P2002" ? "This CMS editor already exists." : error.message);
  process.exitCode = 1;
});
