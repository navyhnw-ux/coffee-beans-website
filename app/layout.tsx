import type { Metadata } from "next";
import Image from "next/image";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/ui/Toast";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Three Brothers Coffee | 精品咖啡豆 · 浅烘 · 中烘 · 深烘",
  description:
    "Three Brothers Coffee Roasters — 精选埃塞俄比亚、肯尼亚、哥伦比亚、哥斯达黎加、危地马拉、巴西、印尼等产地精品咖啡豆，手冲与意式拼配。理科生的慢火烘豆。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col">
        <ToastProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-sand/80 py-10 text-center">
            <div className="flex justify-center">
              <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-full ring-1 ring-sand/40 opacity-90">
                <Image
                  src="/images/logo.png"
                  alt="Three Brothers Coffee Roasters"
                  width={80}
                  height={80}
                  className="h-full w-full object-cover"
                />
              </span>
            </div>
            <p className="mt-6 max-w-lg mx-auto text-roast/90 text-sm leading-relaxed">
              想看这支豆子的完整烘焙曲线？或者想了解我们三人的烘焙日常？
            </p>
            <p className="mt-3 text-bark font-medium">
              来微信 / 小红书找我们：<span className="text-espresso">Three Brothers Coffee</span>
            </p>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
