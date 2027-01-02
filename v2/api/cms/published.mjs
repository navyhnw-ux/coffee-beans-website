import { publicFields } from "../../app/projection.mjs";
// Compatibility for the V1 public envelope. Never forward client credentials,
// arbitrary paths or redirects to the CMS. Only published content crosses origins.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "GET") return res.status(405).end();
  try {
    const r = await fetch(
      "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published",
      {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!r.ok) throw Error();
    const { content } = await r.json();
    if (
      content !== null &&
      (!content || typeof content !== "object" || Array.isArray(content))
    )
      throw Error();
    const visible =
      content === null
        ? null
        : Object.fromEntries(
            ["home", "os", "contact", "beans", "nav"]
              .filter((k) => Object.hasOwn(content, k))
              .map((k) => [k, content[k]]),
          );
    // Keep legacy navigation and asset paths, but use the same contact rules as V2.
    if (visible && Object.hasOwn(visible, "contact")) {
      const safe = publicFields({ content: { contact: visible.contact } }, []);
      visible.contact = safe.site?.contact ?? {};
    }
    return res.status(200).json({ content: visible });
  } catch {
    return res.status(503).json({ error: "Published content unavailable" });
  }
}
