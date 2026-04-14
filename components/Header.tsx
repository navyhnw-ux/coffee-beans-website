import Image from "next/image";
import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-sand/60 bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 transition-opacity hover:opacity-85">
          <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-sand/40 sm:h-14 sm:w-14">
            <Image
              src="/images/logo.png"
              alt="Three Brothers Coffee Roasters"
              width={56}
              height={56}
              className="h-full w-full object-cover"
              priority
            />
          </span>
          <span className="font-display text-base font-semibold text-espresso sm:text-lg">
            Three Brothers Coffee
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link
            href="/"
            className="text-roast/90 transition hover:text-espresso"
          >
            首页
          </Link>
          <Link
            href="/products"
            className="text-roast/90 transition hover:text-espresso"
          >
            全部豆单
          </Link>
          <Link
            href="/products?category=light-roast"
            className="hidden text-roast/90 transition hover:text-espresso sm:inline"
          >
            浅烘焙
          </Link>
          <Link
            href="/products?category=medium-roast"
            className="hidden text-roast/90 transition hover:text-espresso sm:inline"
          >
            中烘焙
          </Link>
          <Link
            href="/products?category=dark-blend"
            className="hidden text-roast/90 transition hover:text-espresso sm:inline"
          >
            深烘/拼配
          </Link>
        </nav>
      </div>
    </header>
  );
}
