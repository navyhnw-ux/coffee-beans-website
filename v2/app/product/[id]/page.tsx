import Craft from "../../craft";
import { season, keys } from "../../season";
import { notFound } from "next/navigation";
import Journey from "../../journey";
import { catalog, publishedCatalog } from "../../catalog";
type Route = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () =>
  [...new Set([...catalog().map((b) => b.id), ...keys])].map((id) => ({ id }));
export async function generateMetadata({ params }: Route) {
  const { id } = await params;
  const base = await publishedCatalog();
  const bean = [...season(base), ...base].find((b) => b.id === id);
  if (!bean) notFound();
  return { title: bean.name + " · 三兄弟咖啡" };
}
export default async function Page({ params }: Route) {
  const { id } = await params;
  const beans = await publishedCatalog();
  if (keys.includes(id)) return <Craft base={beans} view={id} />;
  if (!beans.some((b) => b.id === id)) notFound();
  return <Journey edition="product" productId={id} beans={beans} />;
}
