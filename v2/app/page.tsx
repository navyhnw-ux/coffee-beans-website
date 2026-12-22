import Craft from "./craft";
import { publishedCatalog } from "./catalog";
export const metadata = {
  title: "THREE BROTHERS — COFFEE & CRAFT · 三兄弟咖啡",
  description:
    "关于咖啡，我们始终保持探索。探索本季咖啡、烘焙工艺和 Coffee OS。",
};
export default async function Home() {
  return <Craft base={await publishedCatalog()} />;
}
