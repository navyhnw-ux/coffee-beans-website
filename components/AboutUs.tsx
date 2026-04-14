"use client";

import { useState } from "react";
import Image from "next/image";

export function AboutUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!email && !phone) {
      setMessage({ type: "error", text: "请至少填写邮箱或手机其中一项。" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, note }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error || "提交失败，请稍后再试。" });
        return;
      }
      setMessage({ type: "ok", text: "已收到你的联系方式，我们会在合适的时候联系你。" });
      setName("");
      setEmail("");
      setPhone("");
      setNote("");
    } catch {
      setMessage({ type: "error", text: "网络异常，请稍后重试。" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="about-us"
      className="border-t border-sand/50 bg-white/30 px-4 py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 lg:gap-x-20">
          {/* 左侧：品牌故事 - 图片 public/images/about-story.png */}
          <div className="space-y-6">
            <h2 className="font-display text-fluid-xl font-semibold tracking-tight text-espresso">
              Our Story
            </h2>
            <div className="aspect-[4/3] max-w-md overflow-hidden rounded-xl bg-sand/30">
              <Image
                src="/images/about-story.png"
                alt="Three Brothers Coffee 工作室"
                width={600}
                height={450}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="max-w-md leading-relaxed text-roast/90">
              白天严谨克制，夜晚慢火烘豆。三个人的独立工作室，在毫厘的曲线变化中寻找属于咖啡的纯粹。
            </p>
          </div>

          {/* 右侧：订购指南 + 订阅表单 */}
          <div className="space-y-6">
            <h2 className="font-display text-fluid-xl font-semibold tracking-tight text-espresso">
              How to Order
            </h2>
            <p className="max-w-md leading-relaxed text-roast/90">
              我们坚持微批次接单烘焙，以确保每一支豆子送到你手上时都在最佳赏味期。想获取最新豆单或交流冲煮参数，请添加主理人微信或关注小红书。
            </p>
            <div className="flex flex-wrap items-end gap-8">
              <div className="flex flex-col items-center gap-2">
                <Image
                  src="/images/wechat-qr.jpg"
                  alt="主理人微信二维码"
                  width={144}
                  height={144}
                  className="h-36 w-36 rounded-lg border border-sand/50 bg-white object-contain"
                />
                <span className="text-sm font-medium text-roast/80">微信</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Image
                  src="/images/xiaohongshu-qr.png"
                  alt="小红书二维码"
                  width={144}
                  height={144}
                  className="h-36 w-36 rounded-lg border border-sand/50 bg-white object-contain"
                />
                <span className="text-sm font-medium text-roast/80">小红书</span>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-4 rounded-2xl border border-sand/60 bg-white/70 px-4 py-5 sm:px-5"
            >
              <p className="text-sm text-roast/80">
                留下你的联系方式（邮箱或手机），当有新豆单或特别限量批次时，我们会优先通知你。
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-roast/70">
                    称呼（可选）
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-sm text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
                    placeholder="例：小李 / Li"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-roast/70">
                    邮箱（推荐）
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-sm text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-roast/70">
                    手机（可选）
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-sm text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
                    placeholder="仅数字，无需区号"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-roast/70">
                    备注（可选）
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand/60 px-3 py-2 text-sm text-espresso focus:border-bark focus:outline-none focus:ring-1 focus:ring-bark"
                    placeholder="例：更偏好浅烘 / 有磨豆机"
                  />
                </div>
              </div>
              {message && (
                <p
                  className={`text-xs ${
                    message.type === "ok" ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {message.text}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center rounded-full bg-espresso px-4 py-2 text-sm font-medium text-cream transition hover:bg-roast disabled:opacity-60"
              >
                {submitting ? "提交中…" : "订阅最新豆单"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
