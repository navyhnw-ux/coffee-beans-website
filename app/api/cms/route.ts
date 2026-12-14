import { type NextRequest } from "next/server";
import { z } from "zod";
import { cmsDb } from "@/lib/cms/db";
import { getCmsEditor, isCmsMutation, json } from "@/lib/cms/auth";
import { contentSchema } from "@/lib/cms/content";

const version = z.int().min(0).max(2147483646);
const changeSchema = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("save"), version, content: contentSchema }),
  z.strictObject({ action: z.literal("publish"), version, revisionId: z.cuid() }),
  z.strictObject({ action: z.literal("rollback"), version, revisionId: z.cuid() }),
]);
class ContentConflict extends Error {}
class UnknownRevision extends Error {}

export async function GET() {
  const db = cmsDb();
  if (!db) return json({ error: "官网 CMS 尚未配置" }, 503);
  const editor = await getCmsEditor();
  if (!editor) return json({ error: "请登录官网 CMS" }, 401);

  const data = await db.$transaction(async tx => {
    const state = await tx.cmsState.findUniqueOrThrow({ where: { id: "site" } });
    const [draft, audit] = await Promise.all([
      state.draftId ? tx.cmsRevision.findUniqueOrThrow({ where: { id: state.draftId } }) : null,
      tx.cmsAudit.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 50 }),
    ]);
    return { state, draft, audit };
  });
  return json({ ...data, editor });
}

export async function POST(request: NextRequest) {
  if (!isCmsMutation(request)) return json({ error: "请求来源无效" }, 403);
  const db = cmsDb();
  if (!db) return json({ error: "官网 CMS 尚未配置" }, 503);
  const editor = await getCmsEditor();
  if (!editor) return json({ error: "请登录官网 CMS" }, 401);
  const parsed = changeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: "内容或操作格式无效",
    fields: parsed.error.issues.map(issue => issue.path.join(".")) }, 400);
  const change = parsed.data;
  if (change.action !== "save" && editor.role !== "publisher") {
    return json({ error: "仅发布人员可以发布或回滚官网内容" }, 403);
  }

  try {
    const result = await db.$transaction(async tx => {
      const { count } = await tx.cmsState.updateMany({
        where: { id: "site", version: change.version },
        data: { version: { increment: 1 } },
      });
      if (count !== 1) throw new ContentConflict();

      const state = await tx.cmsState.findUniqueOrThrow({ where: { id: "site" } });
      let revisionId;
      if (change.action === "save") {
        const revision = await tx.cmsRevision.create({ data: { content: change.content } });
        revisionId = revision.id;
        await tx.cmsState.update({ where: { id: "site" }, data: { draftId: revisionId } });
      } else {
        revisionId = change.revisionId;
        if (change.action === "publish" && revisionId !== state.draftId) {
          throw new UnknownRevision();
        }
        if (change.action === "rollback" && !await tx.cmsAudit.findFirst({
          where: { revisionId, action: "publish" },
          select: { id: true },
        })) throw new UnknownRevision();
        await tx.cmsState.update({ where: { id: "site" }, data: { publishedId: revisionId } });
      }
      await tx.cmsAudit.create({ data: { action: change.action, actorEmail: editor.email, revisionId } });
      return { revisionId, version: state.version };
    });
    return json(result);
  } catch (error) {
    if (error instanceof ContentConflict) return json({ error: "内容已更新，请重新读取后再提交" }, 409);
    if (error instanceof UnknownRevision) return json({ error: "此版本无法用于所选操作" }, 400);
    throw error;
  }
}
