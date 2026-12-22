import "./style.css";
import "./round.css";
import "./roast-line.css";
export const metadata = {
  metadataBase: new URL("https://tbcoffeeos.com"),
  description:
    "探索三兄弟咖啡的本季豆单、烘焙工艺、杯测风味和 Coffee OS 三端协作。",
  openGraph: {
    siteName: "三兄弟咖啡",
    locale: "zh_CN",
    type: "website",
    images: [{ url: "/story.webp", alt: "三兄弟咖啡烘焙机" }],
  },
  twitter: { card: "summary_large_image", images: ["/story.webp"] },
  title: "三兄弟咖啡烘焙工作室 · One Bean, One Journey",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
