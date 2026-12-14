import { readFileSync } from "node:fs";
import Journey from "./journey";
import { publishedCatalog } from "./catalog";
export default async function Home() {
  // Deliver the original 78 KB photograph with the first document on high-RTT connections.
  const cover = readFileSync("public/hero.webp").toString("base64");
  return (
    <Journey
      edition="studio"
      beans={await publishedCatalog()}
      cover={"data:image/webp;base64," + cover}
    />
  );
}
