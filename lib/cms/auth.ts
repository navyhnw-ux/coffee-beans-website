import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { cmsDb } from "./db";

export const sessionLifetime = 12 * 60 * 60;
export const cookieName = "website_cms_session";

export const tokenHash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function isCmsRole(role: string) {
  return role === "editor" || role === "publisher";
}

export async function getCmsEditor() {
  const db = cmsDb();
  const token = (await cookies()).get(cookieName)?.value;
  if (!db || !token) return null;

  const session = await db.cmsSession.findUnique({
    where: { tokenHash: tokenHash(token) },
    include: { editor: { select: { id: true, email: true, role: true, disabledAt: true } } },
  });
  if (!session || session.expiresAt <= new Date() || session.editor.disabledAt) return null;
  if (!isCmsRole(session.editor.role)) return null;
  return session.editor;
}

export const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

// The V3 app does not grant cross-origin API access. A custom header forces
// browser preflight for every cross-origin mutation, including simple forms.
export function isCmsMutation(request: NextRequest) {
  return request.headers.get("x-website-cms") === "1" &&
    request.headers.get("content-type")?.split(";")[0] === "application/json";
}

export function setCmsCookie(response: NextResponse, request: NextRequest, token: string, age: number) {
  response.cookies.set(cookieName, token, {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
    sameSite: "strict",
    maxAge: age,
    path: "/",
  });
}
