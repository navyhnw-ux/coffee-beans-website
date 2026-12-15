import Journey from "./journey";
import { publishedCatalog } from "./catalog";
export default async function Home() {
  return (
    <>
      {[
        ["(max-width:760px)", "hero-green-mobile"],
        ["(min-width:761px) and (max-width:1600px)", "hero-green-1080"],
        ["(min-width:1601px)", "hero-green"],
      ].map(([media, file]) => (
        <link
          key={media}
          rel="preload"
          as="image"
          fetchPriority="high"
          media={media}
          href={"/" + file + ".webp"}
        />
      ))}
      <Journey edition="studio" beans={await publishedCatalog()} />
    </>
  );
}
