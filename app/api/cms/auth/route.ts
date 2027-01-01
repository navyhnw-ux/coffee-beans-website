import bcrypt from "bcryptjs";
import { type NextRequest } from "next/server";
import { z } from "zod";
import { cmsDb } from "@/lib/cms/db";
import {
  cookieName, createSessionToken, isCmsRole, isCmsMutation, json, sessionLifetime, setCmsCookie, tokenHash,
} from "@/lib/cms/auth";

const credentialsSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(72).refine(value => Buffer.byteLength(value, "utf8") <= 72),
});
const dummyHash = "$2a$12$I.ZbZ2DMtFqRPqmv2TQKCeHHpmdhBhTm4mv8st.qp.P3DtFyEDqjK";

export async function POST(request: NextRequest) {
  if (!isCmsMutation(request)) return json({ error: "请求来源无效" }, 403);
  const db = cmsDb();
  if (!db) return json({ error: "官网 CMS 尚未配置" }, 503);
  const credentials = credentialsSchema.safeParse(await request.json().catch(() => null));
  if (!credentials.success) return json({ error: "邮箱或密码无效" }, 400);
  const { email, password } = credentials.data;
  const editor = await db.cmsEditor.findUnique({ where: { email } });
  if (!editor || editor.disabledAt || !isCmsRole(editor.role)) {
    await bcrypt.compare(password, dummyHash);
    return json({ error: "邮箱或密码无效" }, 401);
  }

  const key = tokenHash(email);
  const [window] = await db.$queryRaw<{ attempts: number }[]>`
    INSERT INTO "CmsLoginWindow" ("key", "attempts", "resetAt")
    VALUES (${key}, 1, NOW() + INTERVAL '15 minutes')
    ON CONFLICT ("key") DO UPDATE SET
      "attempts" = CASE
        WHEN "CmsLoginWindow"."resetAt" <= NOW() THEN 1
        ELSE LEAST("CmsLoginWindow"."attempts", 6) + 1
      END,
      "resetAt" = CASE
        WHEN "CmsLoginWindow"."resetAt" <= NOW() THEN NOW() + INTERVAL '15 minutes'
        ELSE "CmsLoginWindow"."resetAt"
      END
    RETURNING "attempts"`;
  if (window.attempts > 5) return json({ error: "尝试次数过多，请稍后重试" }, 429);
  if (!await bcrypt.compare(password, editor.passwordHash)) {
    return json({ error: "邮箱或密码无效" }, 401);
  }

  const token = createSessionToken();
  const now = new Date();
  await db.$transaction([
    db.cmsLoginWindow.deleteMany({ where: { key } }),
    db.cmsSession.deleteMany({ where: { expiresAt: { lte: now } } }),
    db.cmsSession.create({
      data: {
        tokenHash: tokenHash(token),
        editorId: editor.id,
        expiresAt: new Date(now.getTime() + sessionLifetime * 1000),
      },
    }),
  ]);
  const response = json({ email: editor.email, role: editor.role });
  setCmsCookie(response, request, token, sessionLifetime);
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isCmsMutation(request)) return json({ error: "请求来源无效" }, 403);
  const token = request.cookies.get(cookieName)?.value;
  await (token ? cmsDb()?.cmsSession.deleteMany({ where: { tokenHash: tokenHash(token) } }) : null);
  const response = json({ ok: true });
  setCmsCookie(response, request, "", 0);
  return response;
}
