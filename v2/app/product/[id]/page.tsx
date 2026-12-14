import Journey from "../../journey";
import { catalog, publishedCatalog } from "../../catalog";
type Route = { params: Promise<{ id: string }> };
export const generateStaticParams = () => catalog().map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Route) {
  const { id } = await params;
  return { title: catalog().find((b) => b.id === id)?.name + " · 三兄弟咖啡" };
}
export default async function Page({ params }: Route) {
  return (
    <Journey
      edition="product"
      productId={(await params).id}
      beans={await publishedCatalog()}
    />
  );
}
