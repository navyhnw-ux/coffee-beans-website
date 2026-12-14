import Journey from "../journey";
import { publishedCatalog } from "../catalog";
export const generateStaticParams = () =>
  ["a", "b", "c"].map((edition) => ({ edition }));
export default async function Page({
  params,
}: {
  params: Promise<{ edition: string }>;
}) {
  return (
    <Journey
      edition={(await params).edition}
      beans={await publishedCatalog()}
    />
  );
}
