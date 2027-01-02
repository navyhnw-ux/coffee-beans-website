import { NextResponse } from "next/server";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, setSessionCookie } from "@/lib/auth";
import { checkRateLimit, recordFailedAttempt, clearAttempts } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";

function getClientIp(request: Request): string {
  // Try various headers for client IP
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  // Fallback to a default
  return "unknown";
}

export async function POST(request: Request) {
  try {
    // Get client IP for rate limiting
    const clientIp = getClientIp(request);

    // Check rate limit
    const rateLimitResult = checkRateLimit(clientIp);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: "登录尝试次数过多，请稍后再试" },
        {
          status: 429,
          headers: rateLimitResult.retryAfter
            ? { "Retry-After": String(rateLimitResult.retryAfter) }
            : undefined,
        }
      );
    }

    const body = await request.json().catch(() => null);

    // Validate input with Zod
    const parseResult = loginSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: parseResult.error.issues[0]?.message || "输入格式错误" },
        { status: 400 }
      );
    }

    const { email, password } = parseResult.data;

    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      recordFailedAttempt(clientIp);
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      recordFailedAttempt(clientIp);
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    // Clear rate limit on successful login
    clearAttempts(clientIp);

    const token = await createSession(admin.email);
    await setSessionCookie(token);
    // The browser uses its HttpOnly cookie. Preserve the legacy miniapp bearer contract.
    const cookieOnly = request.headers.get("x-admin-session") === "cookie";
    return NextResponse.json(cookieOnly ? { ok: true } : { ok: true, token }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return NextResponse.json({ error: "登录失败" }, { status: 500 });
  }
}
