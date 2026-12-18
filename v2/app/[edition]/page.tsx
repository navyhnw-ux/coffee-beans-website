import Journey from "../journey";
import { publishedCatalog } from "../catalog";
export const dynamicParams = false;
export const generateStaticParams = () =>
  [
    "a",
    "b",
    "c",
    "coffee",
    "bean",
    "compare",
    "roast-lab",
    "trace",
    "os",
    "wholesale",
    "journal",
  ].map((edition) => ({ edition }));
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
export async function generateMetadata({
  params,
}: {
  params: Promise<{ edition: string }>;
}) {
  const titles: Record<string, string> = {
    coffee: "咖啡豆单",
    bean:"咖啡详情",
    compare: "风味对比",
    "roast-lab": "烘焙实验室",
    trace: "批次溯源",
    os: "Coffee OS",
    wholesale: "商业合作",
    journal: "工作室日志",
  };
  return {
    title: (titles[(await params).edition] || "烘焙工作室") + " · 三兄弟咖啡",
  };
}
