import { beans } from "./beans.js";

const get = (id) => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const media = (name) => new URL("./media/" + name, import.meta.url).pathname;
const image = (bean) => media(bean.image.split("/").at(-1));
const button = (text, action) => {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = text;
  element.addEventListener("click", action);
  return element;
};

function choices(container, items, select) {
  return items.map((item, index) => {
    const element = button(item, () => select(index));
    element.setAttribute("aria-pressed", "false");
    container.append(element);
    return element;
  });
}

function pressed(elements, index) {
  elements.forEach((element, number) => element.setAttribute("aria-pressed", String(index === number)));
}

function beanButton(bean, label) {
  const element = button(label, () => openBean(bean));
  element.className = "text-button";
  return element;
}

const dialog = get("bean-detail");
let opener = null;
let movingToContact = false;
function openBean(bean) {
  opener = document.activeElement;
  movingToContact = false;
  const content = get("bean-detail-content");
  content.innerHTML = `
    <div class="detail-image"><img src="${image(bean)}" alt="${bean.name} 展品图片" width="650" height="490"></div>
    <div class="detail-copy"><h3 id="bean-title">${bean.name}</h3><p>${bean.origin} · ${bean.spec}</p><p>${bean.intro ?? ""}</p>
    <p>风味：${bean.flavor.join(" / ")}</p><div class="choice-list" role="group" aria-label="查看展品细节"></div>
    <a href="#partner">咨询这支豆 ↗</a></div>`;
  const frame = content.querySelector(".detail-image");
  const perspectives = choices(content.querySelector(".choice-list"), reducedMotion.matches ? ["全图", "放大细节"] : ["全图", "放大细节", "倾斜看展品"], (index) => {
    frame.style.setProperty("--scale", index === 1 ? "1.42" : "1");
    frame.style.setProperty("--rotate", index === 2 && !reducedMotion.matches ? "-19deg" : "0deg");
    pressed(perspectives, index);
  });
  pressed(perspectives, 0);
  content.querySelector("a").addEventListener("click", () => {
    movingToContact = true;
    dialog.close();
    queueMicrotask(() => get("partner").querySelector("summary").focus({ preventScroll: true }));
  });
  if (document.startViewTransition && !reducedMotion.matches) {
    const thumbnail = opener?.querySelector("img");
    if (thumbnail) thumbnail.style.viewTransitionName = "gallery-bean";
    document.startViewTransition(() => {
      if (thumbnail) {
        thumbnail.style.viewTransitionName = "";
        frame.style.viewTransitionName = "gallery-bean";
      }
      if (!dialog.open) dialog.showModal();
    });
  } else dialog.showModal();
}
get("close-bean").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (!movingToContact) opener?.focus({ preventScroll: true });
});

const rail = get("bean-rail");
const cards = beans.map((bean) => {
  const element = button("", () => openBean(bean));
  element.className = "bean";
  element.innerHTML = `<figure><img src="${image(bean)}" alt="" loading="lazy" width="650" height="490"></figure><strong>${bean.name}</strong><small>${bean.flavor.join("  /  ")}</small>`;
  rail.append(element);
  return element;
});
let position = 0;
function updateRail() {
  const start = cards[0].offsetLeft;
  position = cards.reduce((nearest, card, index) =>
    Math.abs(card.offsetLeft - start - rail.scrollLeft) < Math.abs(cards[nearest].offsetLeft - start - rail.scrollLeft) ? index : nearest, 0);
  get("gallery-position").textContent = `${String(position + 1).padStart(2, "0")} / ${cards.length}`;
  get("previous-bean").disabled = rail.scrollLeft < 3;
  get("next-bean").disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 3;
}
function scrollRail(delta) {
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  rail.scrollBy({ left: step * delta, behavior: reducedMotion.matches ? "auto" : "smooth" });
}
get("previous-bean").addEventListener("click", () => scrollRail(-1));
get("next-bean").addEventListener("click", () => scrollRail(1));
rail.addEventListener("scroll", updateRail, { passive: true });
new ResizeObserver(updateRail).observe(rail);
updateRail();

const flavors = [
  ["花香", 0, "清爽轻盈，适合喜欢白花香气和茶感的人。", -42],
  ["果香", 1, "饱满明亮，从乌梅和黑布林的方向开始。", 38],
  ["坚果", 3, "柔和甜感，带一点烤坚果的醇厚。", 122],
  ["巧克力", 4, "偏低沉的甜香，适合寻找可可尾韵的人。", 205],
];
function selectFlavor(index) {
  const [, beanIndex, description, angle] = flavors[index];
  const bean = beans[beanIndex];
  pressed(flavorButtons, index);
  get("flavor-wheel").style.setProperty("--angle", angle + "deg");
  get("flavor-result").innerHTML = `<p>${description}</p><h3>${bean.name}</h3><p>${bean.flavor.join(" · ")}</p>`;
  get("flavor-result").append(beanButton(bean, "看这支豆 ↗"));
}
const flavorButtons = choices(get("flavor-controls"), flavors.map(([name]) => name), selectFlavor);
selectFlavor(0);

const origins = [
  ["埃塞俄比亚", 0, 58, 51, "highland.webp", "盖德奥产区 · 地处东非高地，豆单中这支水洗耶加雪菲常让人联想到花香与柑橘。"],
  ["哥伦比亚", 2, 26, 55, "andes.webp", "考卡山谷 · 安第斯山系的咖啡产区。展品采用特殊发酵处理，呈现热带水果与酒香。"],
  ["巴西", 5, 34, 65, null, "喜拉多产区 · 位于巴西中部高原。展品以花生酱、焦糖和牛奶巧克力为风味线索。"],
];
function selectOrigin(index) {
  const [name, beanIndex, , , photo, description] = origins[index];
  const bean = beans[beanIndex];
  pressed(originButtons, index);
  pressed(markers, index);
  const credits = [
    '霍瓦萨附近的咖啡果分拣 · <a href="https://commons.wikimedia.org/wiki/File:Coffee_berry_sorting_process,_near_Hawassa.jpg">Niels Van Iperen</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · 缩放裁切',
    '金巴亚咖啡园 · <a href="https://commons.wikimedia.org/wiki/File:Cafe_Quimbaya_2005-08-27.jpg">Shaun McRae</a> · <a href="https://creativecommons.org/licenses/by/2.5/">CC BY 2.5</a> · 缩放裁切',
    '展品图来自三兄弟咖啡豆单',
  ];
  get("origin-content").innerHTML = `<img src="${photo ? media(photo) : image(bean)}" alt="" loading="lazy" width="640" height="420"><small>${credits[index]}</small><h3>${name}</h3><p>${description}</p>`;
  get("origin-content").append(beanButton(bean, "查看对应展品 ↗"));
}
const originButtons = choices(get("origin-controls"), origins.map(([name]) => name), selectOrigin);
const markers = origins.map(([name, , x, y], index) => {
  const marker = button("", () => selectOrigin(index));
  marker.setAttribute("aria-label", name + "地图点");
  marker.style.left = x + "%";
  marker.style.top = y + "%";
  get("map-markers").append(marker);
  return marker;
});
selectOrigin(0);

const stages = [
  ["生豆", "记录品种、处理法和水分。批次的密度和含水率会影响烘焙起点。"],
  ["脱水", "热量进入豆芯，水分逐步逸出，豆色从青绿向浅黄变化。"],
  ["梅纳反应", "糖与氨基酸发生一系列反应，形成烘烤香气与棕色。"],
  ["一爆", "蒸汽和气体使豆体膨胀并发出声响。它是判断烘焙进程的一个事件。"],
  ["冷却", "下豆后快速带走热量，减缓余热对已形成风味的影响。"],
  ["杯测", "统一研磨、注水和品尝条件，比较香气、酸甜、口感及余韵。"],
];
let currentStage = -1;
function selectStage(index) {
  if (currentStage === index) return;
  currentStage = index;
  const photo = get("roast-image");
  photo.src = media(`stage-${index}.webp`);
  photo.alt = stages[index][0] + "阶段的咖啡示意影像";
  get("roast-steps").querySelector(".inline-frame")?.remove();
  const preview = photo.cloneNode();
  preview.removeAttribute("id");
  preview.className = "inline-frame";
  stageButtons[index].parentElement.append(preview);
  get("roast-caption").textContent = `0${index + 1} / ${stages[index][0]}`;
  pressed(stageButtons, index);
}
const stageButtons = stages.map(([title, description], index) => {
  const li = document.createElement("li");
  const control = button(`0${index + 1}  /  ${title}`, () => selectStage(index));
  const text = document.createElement("p");
  text.textContent = description;
  li.append(control, text);
  get("roast-steps").append(li);
  return control;
});
selectStage(0);
const desktop = matchMedia("(min-width: 701px)");
const observer = new IntersectionObserver((entries) => {
  if (reducedMotion.matches || !desktop.matches) return;
  for (const entry of entries) {
    if (entry.isIntersecting) selectStage(stageButtons.indexOf(entry.target.firstChild));
  }
}, { rootMargin: "-32% 0px -46% 0px" });
stageButtons.forEach((control) => observer.observe(control.parentElement));

const curve = [78, 94, 120, 145, 163, 179, 188, 196, 204];
const checkpoints = ["回温", "脱水", "脱水", "转黄", "褐变", "褐变", "一爆前", "一爆", "下豆"];
function selectOs(index) {
  pressed(osButtons, index);
  const panel = get("os-panel");
  if (index === 0) {
    const points = curve.map((temp, minute) => `${30 + minute * 62},${190 - (temp - 70) * 1.1}`).join(" ");
    panel.innerHTML = `<h3>烘焙曲线</h3><p>拖动时间尺检查温度和烘焙事件。</p>
      <svg viewBox="0 0 560 210" role="img" aria-label="示例豆温由 78 摄氏度上升至 204 摄氏度">
      <path d="M30 22V195H535M30 55H535M30 105H535M30 155H535" stroke="#c5d5a755" fill="none"/>
      <polyline points="${points}" stroke="#edbc7c" stroke-width="4" fill="none"/><circle id="curve-point" r="7" fill="#fff3d8"/></svg>
      <label for="curve-time">时间（分钟）</label><br><input id="curve-time" type="range" min="0" max="8" value="3"><p id="curve-value"></p>`;
    const time = get("curve-time");
    const renderPoint = () => {
      const minute = Number(time.value);
      get("curve-value").textContent = `${minute}:00 · ${curve[minute]} °C · ${checkpoints[minute]}`;
      get("curve-point").setAttribute("cx", String(30 + minute * 62));
      get("curve-point").setAttribute("cy", String(190 - (curve[minute] - 70) * 1.1));
    };
    time.addEventListener("input", renderPoint);
    renderPoint();
  } else if (index === 1) {
    panel.innerHTML = `<h3>杯测放行</h3><p>演示批次：香气干净、酸质清晰、回甘稳定。按实际工作顺序核对三项。</p>
      <p><label><input type="checkbox"> 样品批次已核对</label></p><p><label><input type="checkbox"> 杯测结果已记录</label></p>
      <p><label><input type="checkbox"> 放行人已确认</label></p><p id="cupping-result">待核对 3 项</p>`;
    const checks = [...panel.querySelectorAll("input")];
    checks.forEach((check) => check.addEventListener("change", () => {
      const remaining = checks.filter((item) => !item.checked).length;
      get("cupping-result").textContent = remaining ? `待核对 ${remaining} 项` : "已完成演示放行";
    }));
  } else {
    panel.innerHTML = `<h3>成品库存</h3><p>拖动预留量，查看小程序仍可使用的库存。</p>
      <table><thead><tr><th scope="col">示例批次</th><th scope="col">在库</th><th scope="col">预留</th><th scope="col">可售</th></tr></thead>
      <tbody><tr><th scope="row">TB-DEMO</th><td>24 袋</td><td id="reserved"></td><td id="sellable"></td></tr></tbody></table>
      <label for="stock-slider">预留袋数</label><br><input type="range" id="stock-slider" min="0" max="24" value="7">`;
    const slider = get("stock-slider");
    const stock = () => {
      get("reserved").textContent = slider.value + " 袋";
      get("sellable").textContent = String(24 - Number(slider.value)) + " 袋";
    };
    slider.addEventListener("input", stock);
    stock();
  }
}
const osButtons = choices(get("os-controls"), ["烘焙曲线", "杯测放行", "库存预留"], selectOs);
selectOs(0);

function articles(container, items) {
  items.forEach(([title, description]) => {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const paragraph = document.createElement("p");
    summary.textContent = title;
    paragraph.textContent = description;
    details.append(summary, paragraph);
    container.append(details);
  });
}
articles(get("journal-articles"), [
  ["冲煮指南 · 15 克手冲起点", "试用 15 克咖啡与 240 克水，水温约 92 °C。用约 35 克水均匀润湿，等待 30 秒，再分两段注至总量。口感偏尖时试着磨细一点，过苦且干涩时试着磨粗一点。每次只改一项。"],
  ["烘焙手记 · 一爆之后", "记录第一声连续爆裂开始时的温度和时间。比较同一支生豆的两锅样品时，同时看一爆后的发展时间和盲杯口感，避免用一个数字代替杯测结果。"],
  ["豆单笔记 · 从花香闻到果香", "把水洗耶加雪菲与肯尼亚 AA 并排冲煮，保持粉水比和水温一致。温度下降时再各喝一口，先记花香或果香，接着比较酸质形态和余韵。"],
  ["工作室日常 · 样品的第一排", "给样品编号，用同一研磨刻度和注水量做一轮杯测。先记干香、湿香与入口，再等样品降温复核。把烘焙曲线留到记录完成后查看。"],
]);
articles(get("partner-details"), [
  ["定制拼配", "告诉我们使用场景、萃取设备、目标风味及预计用量。先讨论样品和盲测，再确认拼配方向及交付周期。"],
  ["咖啡豆批发", "适合门店、餐饮与企业用豆。询价时附上月用量、仓储条件、目标规格和收货城市，方便核对供货和烘焙排期。"],
  ["专业烘焙服务", "交流生豆信息、期望风味、最低批量及质检标准。可先核对试烘条件，然后讨论批次记录和包装交接。"],
  ["工作室体验", "如想参加杯测、手冲交流或工作室参观，可联系了解未来场次。开放日期以工作室确认为准。"],
]);

const opening = get("opening");
opening.addEventListener("pointerenter", async () => {
  if (reducedMotion.matches || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  try {
    const { installHeroLight } = await import("./hero-light.js");
    installHeroLight(opening, reducedMotion);
  } catch {
    // The responsive photograph is the default rendering.
  }
}, { once: true });
