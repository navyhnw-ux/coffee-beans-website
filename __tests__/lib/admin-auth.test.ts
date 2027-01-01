/** @jest-environment node */
import { POST as adminLogin } from "@/app/api/auth/login/route";
import { POST as cmsLogin } from "@/app/api/cms/auth/route";
import { NextRequest } from "next/server";
import { cmsDb } from "@/lib/cms/db";
import { setSessionCookie } from "@/lib/auth";

jest.mock("@/lib/prisma", () => ({
  prisma: { admin: { findUnique: async () => ({ email: "admin@example.invalid", passwordHash: "fixture" }) } },
}));
jest.mock("@/lib/auth", () => ({
  createSession: async () => "test-only-token", setSessionCookie: jest.fn(),
}));
jest.mock("@/lib/cms/db", () => ({ cmsDb: jest.fn() }));
jest.mock("bcryptjs", () => ({ compare: async () => true }));

const credentials = { email: "admin@example.invalid", password: "test-only" };
it("returns the legacy bearer only for legacy requests", async () => {
  const legacy = new Request("https://example.invalid/api/auth/login", {
    method: "POST", body: JSON.stringify(credentials),
  });
  const browser = legacy.clone();
  browser.headers.set("X-Admin-Session", "cookie");
  const response = await adminLogin(browser);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(await response.json()).toEqual({ ok: true });
  expect(setSessionCookie).toHaveBeenCalledWith("test-only-token");
  expect(await (await adminLogin(legacy)).json()).toEqual({ ok: true, token: "test-only-token" });
});

it("normalizes CMS email and refuses unknown roles before creating any session", async () => {
  const findUnique = jest.fn().mockResolvedValue({ role: "viewer" });
  (cmsDb as jest.Mock).mockReturnValue({ cmsEditor: { findUnique } });
  const request = new NextRequest("https://example.invalid/api/cms/auth", {
    method: "POST", headers: { "X-Website-Cms": "1", "Content-Type": "application/json" },
    body: JSON.stringify({ ...credentials, email: " ADMIN@example.invalid " }),
  });
  const response = await cmsLogin(request);
  expect(findUnique).toHaveBeenCalledWith({ where: { email: credentials.email } });
  expect(response.status).toBe(401);
  expect(response.headers.has("set-cookie")).toBe(false);
});
