import Journey from "./journey";
import { publishedCatalog } from "./catalog";
export default async function Home() {
  return <Journey edition="studio" beans={await publishedCatalog()} />;
}
