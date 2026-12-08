import { beans, featured, blindBox, beanUrl, mediaUrl } from "./catalog-data.js";
const get = (id) => document.getElementById(id);
const find = (slug) => beans.find((bean) => bean.slug === slug);

function renderCard(bean) {
  const notes = bean.flavor?.join(" · ") || bean.direction?.flavor.join(" · ");
  const methods = (bean.methods || bean.direction?.methods)?.join(" / ");
  return `<article class="season-card">
    <a href="${beanUrl(bean)}" class="season-card-link">
    ${bean.media ? `<img src="${mediaUrl(bean.media)}" alt="" loading="lazy" width="650" height="490">` : ""}
    <div class="season-card-copy"><span class="season-meta">${bean.kind} · ${bean.status}</span>
    <h3>${bean.name}</h3><p>${[bean.roast, notes && (bean.direction ? "选品方向：" : "") + notes, methods].filter(Boolean).join(" / ") || bean.origin}</p>
    <span class="season-card-action">查看豆款 ↗</span></div></a>
  </article>`;
}

if (get("season-list")) {
  const params = new URLSearchParams(location.search);
  const kinds = ["全部", "单品", "拼配"];
  const allowed = new Set(kinds);
  let kind = allowed.has(params.get("kind")) ? params.get("kind") : "全部";
  const list = get("season-list");
  const flavor = get("filter-flavor");
  const method = get("filter-method");
  kinds.forEach((label) => {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.addEventListener("click", () => { kind = label; render(); });
    get("filter-kind").append(control);
  });
  function render() {
    for (const control of get("filter-kind").children) control.setAttribute("aria-pressed", String(control.textContent === kind));
    const visible = beans.filter((bean) =>
      (kind === "全部" || kind === bean.kind) &&
      (!flavor.value || (bean.profile || bean.direction?.profile)?.includes(flavor.value)) &&
      (!method.value || (bean.methods || bean.direction?.methods)?.includes(method.value)));
    get("filter-result").textContent = [kind, flavor.value, method.value, visible.length + " 款"].filter(Boolean).join(" · ");
    list.innerHTML = visible.length ? visible.map(renderCard).join("") : `<p>该组合没有已录入的豆款。</p><button type="button" class="text-button">清除筛选</button>`;
    list.querySelector("button")?.addEventListener("click", () => {
      kind = "全部";
      flavor.value = method.value = "";
      render();
      get("filter-kind").firstElementChild.focus();
    });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) list.animate([{ opacity: .6 }, { opacity: 1 }], { duration: 160 });
  }
  flavor.addEventListener("change", render);
  method.addEventListener("change", render);
  render();
}

if (get("season-detail")) {
  const selected = new URLSearchParams(location.search).get("bean");
  const bean = find(selected);
  if (!bean) {
    get("season-detail").innerHTML = '<h1>找不到这支豆</h1><p><a href="/gallery/catalog.html">返回本季豆单 ↗</a></p>';
  } else {
    document.title = bean.name + " · 三兄弟咖啡";
    const fields = [
      ["国家与产区", bean.origin], ["庄园或处理站", bean.farm], ["品种", bean.variety], ["海拔", bean.elevation],
      ["处理法", bean.process], ["烘焙度", bean.roast], ["风味", bean.flavor?.join(" · ")],
      ["口感", bean.body], ["推荐饮法", bean.methods?.join(" / ")], ["萃取参数", bean.extraction],
      ["公开批次", bean.batch], ["选品方向", bean.direction?.flavor.join(" · ")],
      ["候选推荐饮法", bean.direction?.methods.join(" / ")],
    ].filter(([, value]) => value);
    get("season-detail").innerHTML = `
      <div class="chapter"><span>${bean.kind} / ${bean.status}</span><a href="/gallery/catalog.html">返回本季豆单 ↗</a></div>
      <h1>${bean.name}</h1>
      ${bean.media ? `<img class="detail-bean-photo" src="${mediaUrl(bean.media)}" alt="${bean.name}包装展品图" width="650" height="490">` : ""}
      ${fields.length ? `<dl>${fields.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>` : ""}
      ${bean.slug === featured.slug ? '<p>此豆的批次影像、杯测与实测冲煮记录待公开。</p><p><a href="/#batch-story">看这一锅的记录 ↗</a></p>' : ""}
      ${bean.sizes ? `<section class="season-stock"><h2>历史公开价目</h2><p>供应与成交价以工作室当次确认的豆单为准。</p><ul>${bean.sizes.map(([grams, price]) => `<li>${grams}g · ¥${price.toFixed(2)}</li>`).join("")}</ul><a class="season-primary" href="/#partner">咨询供应与购买 ↗</a></section>` : '<p>完成采购与杯测确认后更新发布状态。</p>'}`;
  }
}

if (get("season-home")) {
  get("feature-name").textContent = featured.name;
  get("feature-roast").textContent = featured.roast;
  get("feature-card").innerHTML = renderCard(featured);
  document.querySelectorAll("[data-feature-link]").forEach((link) => { link.href = beanUrl(featured); });
}
const box = get("blind-box");
if (box) box.innerHTML = `<h3>${blindBox.name}</h3><p>${blindBox.spec} · ${blindBox.status}</p><p>${blindBox.description}</p><a href="/#partner">咨询盲盒 ↗</a>`;
