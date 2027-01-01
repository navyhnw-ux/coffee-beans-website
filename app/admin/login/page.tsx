"use client";

import { Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { adminDestination } from "@/lib/admin-destination";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = adminDestination(searchParams.get("from"));
  const pending = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Session": "cookie" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "登录失败");
        return;
      }
      router.replace(from);
    } catch {
      setError("网络错误");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-sand/60 bg-white p-8 shadow-sm"
      >
        <h1 className="font-display text-xl font-semibold text-espresso">
          后台登录
        </h1>
        <p className="mt-1 text-sm text-roast/70">使用管理员账号登录</p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-roast/80">邮箱</label>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-roast/80">密码</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
              required
            />
          </div>
        </div>
        {error && (
          <p className="mt-4 text-sm text-red-600">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-espresso py-2.5 font-medium text-cream transition hover:bg-roast disabled:opacity-60"
        >
          {loading ? "登录中…" : "登录"}
        </button>
      </form>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-sm rounded-2xl border border-sand/60 bg-white p-8 shadow-sm animate-pulse">
          <div className="h-6 w-32 bg-sand/50 rounded" />
          <div className="mt-4 h-4 w-48 bg-sand/40 rounded" />
          <div className="mt-6 space-y-4">
            <div className="h-10 bg-sand/40 rounded" />
            <div className="h-10 bg-sand/40 rounded" />
          </div>
          <div className="mt-6 h-10 bg-sand/50 rounded" />
        </div>
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  );
}
