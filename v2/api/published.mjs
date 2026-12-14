const source = "https://tbcoffee-website-v1-rc.vercel.app/api/cms/published";
const short = (x) =>
  typeof x === "string" && x.trim().length > 0 && x.length <= 100;
export function publicFields(data, ids) {
  if (!data || !Object.hasOwn(data, "content")) throw Error("Invalid response");
  const fields = data.content?.beans;
  const result = {};
  for (const id of ids) {
    const item = fields?.[id];
    if (!item) continue;
    const row = {};
    if (short(item.name)) row.name = item.name;
    if (
      Array.isArray(item.notes) &&
      item.notes.length <= 12 &&
      item.notes.every(short)
    )
      row.notes = item.notes;
    if (Object.keys(row).length) result[id] = row;
  }
  const site = {};
  for (const key of ["home", "os", "contact"]) {
    const source = data.content?.[key],
      out = {};
    if (!source) continue;
    if (key !== "contact" && short(source.title)) out.title = source.title;
    if (
      typeof source.description === "string" &&
      source.description.trim() &&
      source.description.length <= 500
    )
      out.description = source.description;
    if (key === "contact") {
      if (
        typeof source.email === "string" &&
        /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(source.email)
      )
        out.email = source.email;
      for (const [field, host] of [
        ["wechatUrl", "weixin.qq.com"],
        ["xiaohongshuUrl", "xiaohongshu.com"],
      ]) {
        if (!source[field]) continue;
        try {
          const u = new URL(source[field]);
          if (
            u.protocol === "https:" &&
            !u.username &&
            !u.password &&
            !u.port &&
            (u.hostname === host || u.hostname.endsWith("." + host))
          )
            out[field] = u.href;
        } catch {}
      }
    }
    if (Object.keys(out).length) site[key] = out;
  }
  if (Object.keys(site).length) result.site = site;
  return result;
}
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
