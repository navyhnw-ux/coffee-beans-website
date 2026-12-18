const source = "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published";
import { publicFields } from "../app/projection.mjs";
export { publicFields };
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).end();
  try {
    const { default: ids } = await import("../app/ids.json", {
      with: { type: "json" },
    });
    const upstream = await fetch(source, {
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok) throw Error();
    return res.status(200).json(publicFields(await upstream.json(), ids));
  } catch {
    return res.status(503).json({ error: "Published catalogue unavailable" });
  }
}
