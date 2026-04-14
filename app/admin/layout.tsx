import Link from "next/link";
import { AdminLogout } from "@/components/AdminLogout";

export default function AdminLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-sand/20">
      <div className="border-b border-sand/60 bg-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            href="/admin"
            className="font-display font-semibold text-espresso"
          >
            后台
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            <Link
              href="/admin/products"
              className="text-roast/90 hover:text-espresso"
            >
              豆单管理
            </Link>
            <Link
              href="/admin/categories"
              className="text-roast/90 hover:text-espresso"
            >
              分类管理
            </Link>
            <Link
              href="/admin/subscriptions"
              className="hidden text-roast/90 hover:text-espresso sm:inline"
            >
              订阅
            </Link>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-roast/90 hover:text-espresso"
            >
              预览前台
            </Link>
            <AdminLogout />
          </nav>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
    </div>
  );
}
