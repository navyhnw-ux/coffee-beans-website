import type { Metadata } from "next";
import { SiteEditor } from "./site-editor";

export const metadata: Metadata = {
  title: "官网内容管理 · 三兄弟咖啡",
  robots: { index: false, follow: false },
};

export default function CmsPage() {
  return <SiteEditor />;
}
