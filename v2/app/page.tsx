import Journey from "./journey";
import { catalog } from "./catalog";
export default function Home() {
  return <Journey edition="studio" beans={catalog()} />;
}
