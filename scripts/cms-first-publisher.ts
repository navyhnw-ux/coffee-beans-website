// Explicit operator command only. Never run from the normal build or a public route.
import { cmsDb } from "../lib/cms/db";
import { z } from "zod";

async function main() {
  if (!process.env.CMS_DATABASE_URL?.startsWith("neon:")) throw Error();
  const db = cmsDb();
  if (!db) throw Error();
  try {
    const { email, passwordHash } = z.strictObject({
      email: z.email(), passwordHash: z.string().regex(/^\$2[aby]\$12\$[./A-Za-z0-9]{53}$/),
    }).parse(JSON.parse(process.env.CMS_INITIAL_ACCOUNT || ""));
    await db.$transaction(async tx => {
      const state = await tx.cmsState.findUniqueOrThrow({ where: { id: "site" } });
      if (state.version !== 0 || state.publishedId || state.draftId || await tx.cmsState.count() !== 1 ||
          await tx.cmsEditor.count() || await tx.cmsAudit.count() || await tx.cmsRevision.count() ||
          await tx.cmsSession.count() || await tx.cmsLoginWindow.count()) throw Error();
      await tx.cmsEditor.create({ data: { email, passwordHash, role: "publisher" } });
    }, { isolationLevel: "Serializable", timeout: 20000 });
  } finally {
    await db.$disconnect();
  }
}
main().catch(() => {
  console.error("Initial CMS publisher provisioning refused or failed.");
  process.exitCode = 1;
});
