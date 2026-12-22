import "./style.css";
import "./round.css";
import "./roast-line.css";
export const metadata = {
  title: "三兄弟咖啡烘焙工作室 · One Bean, One Journey",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
