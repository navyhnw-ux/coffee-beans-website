import { cmsDb } from "@/lib/cms/db";
import { getCmsEditor, json } from "@/lib/cms/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = cmsDb();
  if (!db) return json({ error: "官网 CMS 尚未配置" }, 503);
  if (!await getCmsEditor()) return json({ error: "请登录官网 CMS" }, 401);
  const rows = await db.$queryRaw<{ content: unknown }[]>`
    SELECT r."content"
    FROM "CmsState" s JOIN "CmsRevision" r ON r."id" = s."draftId"
    WHERE s."id" = 'site'`;
  return json({ content: rows[0]?.content ?? null });
}
