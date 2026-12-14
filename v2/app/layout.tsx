import "./style.css";
import "./round.css";
export const metadata = {
  title: "三兄弟咖啡烘焙工作室 · One Bean, One Journey",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
