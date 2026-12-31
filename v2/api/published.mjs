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
    // Keep both attempts inside the client's ten-second budget. Never retry writes,
    // authorization failures, malformed content, or permanent HTTP errors.
    const read = (ms) =>
      fetch(source, {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(ms),
      });
    let upstream = await read(5000).catch(() => null);
    if (!upstream || [502, 503, 504].includes(upstream.status)) {
      await upstream?.body?.cancel();
      upstream = await read(2800);
    }
    if (!upstream.ok) throw Error();
    return res.status(200).json(publicFields(await upstream.json(), ids));
  } catch {
    return res.status(503).json({ error: "Published catalogue unavailable" });
  }
}
