import { cmsDb } from "@/lib/cms/db";
import { json } from "@/lib/cms/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = cmsDb();
  if (!db) return json({ content: null });
  const rows = await db.$queryRaw<{ content: unknown }[]>`
    SELECT r."content"
    FROM "CmsState" s JOIN "CmsRevision" r ON r."id" = s."publishedId"
    WHERE s."id" = 'site'`;
  return json({ content: rows[0]?.content ?? null });
}
