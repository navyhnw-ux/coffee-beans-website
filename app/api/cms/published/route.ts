import { cmsDb } from "@/lib/cms/db";
import { json } from "@/lib/cms/auth";
import { contentSchema } from "@/lib/cms/content";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = cmsDb();
  if (!db) return json({content:null});
  const rows = await db.$queryRaw<{ content: unknown }[]>`
    SELECT r."content" FROM "CmsState" s JOIN "CmsRevision" r ON r."id" = s."publishedId"
    WHERE s."id" = 'site'`;
  if(!rows.length)return json({content:null});
  const parsed=contentSchema.safeParse(rows[0].content);
  if(!parsed.success)return json({error:"已发布版本格式不兼容"},503);
  const content=parsed.data;
  // Preserve only the tombstone, never the unpublished product copy or images.
  for(const [id,bean] of Object.entries(content.beans??{})){
    if(bean.listed===false)content.beans![id]={listed:false};
  }
  return json({content});
}
