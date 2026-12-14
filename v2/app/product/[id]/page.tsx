import { notFound } from "next/navigation";
import Journey from "../../journey";
import { catalog, publishedCatalog } from "../../catalog";
type Route = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalog().map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Route) {
  const { id } = await params;
  const bean = (await publishedCatalog()).find((b) => b.id === id);
  if (!bean) notFound();
  return { title: bean.name + " · 三兄弟咖啡" };
}
export default async function Page({ params }: Route) {
  const { id } = await params;
  const beans = await publishedCatalog();
  if (!beans.some((b) => b.id === id)) notFound();
  return <Journey edition="product" productId={id} beans={beans} />;
}
