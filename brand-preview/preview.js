const products = {
  ethiopia: ["埃塞俄比亚 耶加雪菲（水洗）", "原官网风味记录：柑橘花茶。"],
  brazil: ["巴西 喜拉多（日晒）", "原官网产地记录：巴西喜拉多产区。"],
  blend: ["「曼巴」经典意式拼配", "原官网构成记录：曼特宁与巴西拼配。"],
};
const demos = {
  inventory: ["生豆库存", "演示批次 A · 入库、领用、余量"],
  roast: ["烘焙曲线", "演示批次 B · 温度与变化率"],
  trace: ["批次溯源", "演示批次 C · 产地、烘焙、包装"],
};
const detail = document.querySelector("#detail");
for (const button of document.querySelectorAll("[data-detail]")) {
  button.addEventListener("click", () => {
    const product = button.dataset.detail;
    const image = document.querySelector("#detail-image");
    if (!gallery) image.src = "assets/" + product + ".webp";
    image.alt = (button.dataset.name ?? products[product][0]) + "包装";
    document.querySelector("#detail-title").textContent = button.dataset.name ?? products[product][0];
    document.querySelector("#detail-note").textContent = (button.dataset.note ? button.dataset.origin + "。 " + button.dataset.note : products[product][1]) + " 当前规格、价格与库存待核实。";
    if (gallery) {
      const flavor = button.dataset.flavor;
      document.querySelector("#gallery-flavor").textContent = flavor ? "风味："+flavor : "";
      currentProduct = product;
      setSlide(0);
    }
    detail.showModal();
  });
}
const demoButtons = document.querySelectorAll("[data-demo]");
for (const button of demoButtons) {
  button.addEventListener("click", () => {
    const [title, description] = demos[button.dataset.demo];
    document.querySelector("#demo-title").textContent = title;
    document.querySelector("#demo-body").textContent = description;
    document.querySelector("#demo-curve").hidden = button.dataset.demo !== "roast";
    for (const option of demoButtons) option.setAttribute("aria-pressed", String(option === button));
  });
}

const catalogue = Array.from(document.querySelectorAll("[data-bean-kind]"));
const filters = document.querySelectorAll("[data-bean-filter]");
const search = document.querySelector("#bean-search");
const query = document.querySelector("#bean-query");
const results = document.querySelector("#bean-results");
const originFilter = document.querySelector("#bean-origin");
const flavorFilter = document.querySelector("#bean-flavor");
const extraFilters = [...document.querySelectorAll("[data-extra]")];
const confirmedCuppingFacets = {
  // Historical catalogue entries. Blank fields stay unknown until confirmed.
  sidamo: { roast: "中浅烘" },
  yirgacheffe: { roast: "浅烘焙", brew: "手冲" },
  "spark-blend": { roast: "标准深烘" },
  "rock-blend-1": { roast: "中深烘" },
  "rock-blend-2": { roast: "中深烘" },
};
function readBeanFacets(bean) {
  const details = bean.querySelector("[data-detail]");
  return {
    origin: details.dataset.origin,
    flavors: details.dataset.flavor.split("、").map(note => note.trim()).filter(Boolean),
  };
}
const beanFacets = new Map(catalogue.map(bean => [bean, readBeanFacets(bean)]));
function setOptions(select, values) {
  for (const value of [...new Set(values)].sort((a, b) => a.localeCompare(b, "zh-CN"))) {
    select.add(new Option(value, value));
  }
}
let activeFilter = "all";
function filterBeans() {
  const terms = query.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const bean of catalogue) {
    const text = bean.textContent.toLocaleLowerCase();
    const { origin, flavors } = beanFacets.get(bean);
    bean.hidden = (originFilter.value !== "" && origin !== originFilter.value)
      || (flavorFilter.value !== "" && !flavors.includes(flavorFilter.value))
      || extraFilters.some(select => select.value &&
        (confirmedCuppingFacets[bean.id]?.[select.dataset.extra] ?? "待确认") !== select.value)
      || (activeFilter !== "all" && bean.dataset.beanKind !== activeFilter)
      || !terms.every(term => text.includes(term));
    if (!bean.hidden) count++;
  }
  results.textContent = count ? `找到 ${count} 支豆` : "没有符合条件的豆款。";
}
function refreshBeanOptions() {
  const origin = originFilter.value;
  const flavor = flavorFilter.value;
  originFilter.length = 1;
  flavorFilter.length = 1;
  const facets = [...beanFacets.values()];
  setOptions(originFilter, facets.map(item => item.origin).filter(value => !value.includes("待确认")));
  setOptions(flavorFilter, facets.flatMap(item => item.flavors));
  if ([...originFilter.options].some(option => option.value === origin)) originFilter.value = origin;
  if ([...flavorFilter.options].some(option => option.value === flavor)) flavorFilter.value = flavor;
}
if (search) {
  search.hidden = false;
  results.hidden = false;
  search.addEventListener("submit", event => event.preventDefault());
  query.addEventListener("input", filterBeans);
  refreshBeanOptions();
  window.addEventListener("tbcoffee:cms-beans", () => {
    for (const bean of catalogue) beanFacets.set(bean, readBeanFacets(bean));
    refreshBeanOptions();
    filterBeans();
  });
  originFilter.addEventListener("change", filterBeans);
  flavorFilter.addEventListener("change", filterBeans);
  const params = new URLSearchParams(location.search);
  for (const select of extraFilters) {
    const values = Object.values(confirmedCuppingFacets).map(facets => facets[select.dataset.extra]).filter(Boolean);
    setOptions(select, [...values, "待确认"]);
    const requested = params.get(select.dataset.extra);
    if (values.includes(requested)) select.value = requested;
    select.addEventListener("change", filterBeans);
  }
  search.addEventListener("reset", event => {
    event.preventDefault();
    query.value = "";
    originFilter.value = "";
    flavorFilter.value = "";
    for (const select of extraFilters) select.value = "";
    activeFilter = "all";
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter.dataset.beanFilter === "all"));
    filterBeans();
  });
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      activeFilter = filter.dataset.beanFilter;
      for (const option of filters) option.setAttribute("aria-pressed", String(option === filter));
      filterBeans();
    });
  }
  filterBeans();
}
const comparison = document.querySelector("#bean-compare");
const selected = new Set();
function renderComparison(message) {
  const slots = document.querySelector("#compare-items");
  slots.replaceChildren();
  for (const bean of selected) {
    const item = document.createElement("article");
    for (const selector of ["h3", ".bean-copy span", ".bean-copy p"]) {
      item.append(bean.querySelector(selector).cloneNode(true));
    }
    slots.append(item);
  }
  document.querySelector("#compare-status").textContent = message ?? `已选择 ${selected.size} / 2 支豆。`;
  for (const bean of catalogue) {
    const button = bean.querySelector("[data-compare]");
    const included = selected.has(bean);
    button.setAttribute("aria-pressed", String(included));
    button.textContent = included ? "移出比较" : "加入比较";
  }
}
if (comparison) {
  comparison.hidden = false;
  for (const bean of catalogue) {
    const button = bean.querySelector("[data-compare]");
    button.hidden = false;
    button.addEventListener("click", () => {
      if (selected.has(bean)) selected.delete(bean);
      else if (selected.size < 2) selected.add(bean);
      else { renderComparison("最多比较两支豆，请先移出一支。"); return; }
      renderComparison();
    });
  }
  document.querySelector("#clear-compare").addEventListener("click", () => {
    selected.clear();
    renderComparison();
  });
}
const gallery = document.querySelector("#bean-gallery");
const slides = document.querySelectorAll("[data-slide]");
const slideNames = ["包装", "熟豆", "杯测"];
const slideSlots = ["packaging", "beans", "cupping"];
const galleryImages = gallery ? fetch("bean-image-map.json")
  .then(response => {
    if (!response.ok) throw new Error("豆款图册暂时无法加载");
    return response.json();
  })
  .then(data => data.images)
  .catch(() => null) : null;
let activeSlide = 0;
let currentProduct;
let renderRequest = 0;
async function setSlide(index) {
  const request = ++renderRequest;
  activeSlide = index;
  const image = document.querySelector("#detail-image");
  const status = document.querySelector("#gallery-status");
  image.hidden = true;
  status.textContent = "正在读取图片…";
  for (const slide of slides) slide.setAttribute("aria-pressed", String(Number(slide.dataset.slide) === index));

  const images = await galleryImages;
  if (request !== renderRequest) return;
  const slot = slideSlots[index];
  const customImage = window.tbcoffeeCmsBeans?.[currentProduct]?.[slot];
  const bundledImage = images?.[currentProduct]?.[slot];
  if (customImage || bundledImage) {
    image.src = customImage || "assets/" + bundledImage;
    image.alt = document.querySelector("#detail-title").textContent + " · " + slideNames[index];
    image.hidden = false;
    status.textContent = slideNames[index] + (customImage ? "" : "示意图");
  } else {
    status.textContent = "该图片暂时无法读取。";
  }
}
if (gallery) {
  gallery.hidden = false;
  for (const slide of slides) slide.addEventListener("click", () => setSlide(Number(slide.dataset.slide)));
  let start;
  detail.addEventListener("touchstart", event => { start = event.changedTouches[0]; }, { passive: true });
  detail.addEventListener("touchend", event => {
    if (!start) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(clientY - start.clientY)) {
      setSlide(Math.max(0, Math.min(2, activeSlide + (dx < 0 ? 1 : -1))));
    }
    start = undefined;
  }, { passive: true });
}
