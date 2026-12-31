const paragraph = (x) => typeof x === "string" && x.trim() && x.length <= 500;
function asset(value) {
  if (typeof value !== "string" || value.length > 600) return;
  if (/^assets\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i.test(value))
    return "https://tbcoffee-website-v1-rc.vercel.app/v3/" + value;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port
    )
      return url.href;
  } catch {}
}
const short = (x) =>
  typeof x === "string" && x.trim().length > 0 && x.length <= 100;
export function publicFields(data, ids) {
  if (!data || !Object.hasOwn(data, "content")) throw Error("Invalid response");
  ids = [...ids, "kitano", "blind-box"];
  const fields = data.content?.beans;
  const result = {};
  const added = Object.keys(fields ?? {})
    .filter((id) => /^coffee-[a-z0-9][a-z0-9-]{0,39}$/.test(id))
    .slice(0, 120);
  for (const id of [...ids, ...added]) {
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
    if (item.listed === false) {
      if (ids.includes(id)) result[id] = { listed: false };
      continue;
    }
    for (const k of ["origin", "roast", "process", "brew", "spec"])
      if (short(item[k])) row[k] = item[k];
    if (item.kind === "单品" || item.kind === "拼配") row.kind = item.kind;
    if (
      row.spec &&
      Number.isSafeInteger(item.price) &&
      item.price > 0 &&
      item.price <= 99999999
    )
      row.price = item.price;
    for (const k of ["packaging", "beans", "cupping"])
      if (asset(item[k])) row[k] = asset(item[k]);
    if (
      !ids.includes(id) &&
      !(row.name && row.kind && row.packaging && row.beans && row.cupping)
    )
      continue;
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
    if (key === "home" && asset(source.heroImage))
      out.heroImage = asset(source.heroImage);
    if (
      key === "home" &&
      typeof source.heroVideo === "string" &&
      source.heroVideo.length <= 600
    ) {
      try {
        const u = new URL(source.heroVideo);
        if (
          u.protocol === "https:" &&
          !u.port &&
          !u.username &&
          !u.password &&
          !u.search &&
          !u.hash &&
          /\.(mp4|webm)$/i.test(u.pathname)
        )
          out.heroVideo = u.href;
      } catch {}
    }
    if (key === "os") {
      if (paragraph(source.demoDescription))
        out.demoDescription = source.demoDescription;
      if (source.trialEnabled === true) out.trialEnabled = true;
    }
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
  for (const key of ["lab", "journal", "wholesale", "trace", "studio"]) {
    const section = data.content?.sections?.[key];
    if (!section) continue;
    const entry = {};
    if (short(section.title)) entry.title = section.title;
    if (paragraph(section.description)) entry.description = section.description;
    if (asset(section.image)) entry.image = asset(section.image);
    if (Array.isArray(section.entries))
      entry.entries = section.entries
        .filter((x) => short(x?.title) && paragraph(x?.text))
        .slice(0, 12)
        .map(({ title, text }) => ({ title, text }));
    site[key] = entry;
  }
  const nav = {};
  for (const [slug, label] of Object.entries({
    home: "index.html",
    coffee: "coffee.html",
    "roast-lab": "roastery.html",
    os: "os.html",
    journal: "studio.html",
    wholesale: "wholesale.html",
    trace: "trace",
    compare: "compare",
    contact: "studio.html#contact",
    trial: "membership.html",
    flavor: "index.html#flavor",
  })) {
    if (short(data.content?.nav?.[label])) nav[slug] = data.content.nav[label];
  }
  if (Object.keys(nav).length) site.nav = nav;
  if (Object.keys(site).length) result.site = site;
  return result;
}
