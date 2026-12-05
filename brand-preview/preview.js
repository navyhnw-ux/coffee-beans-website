const directions = {
  journal: ["从一颗豆，到一杯咖啡。", "沿着产地、烘焙与杯测的记录，找到你想慢慢喝的一杯。"],
  roastery: ["在烘焙现场。", "从一批生豆到一杯咖啡，读懂香气背后的工艺。"],
  shop: ["为今天挑一支豆。", "从一支单品到日常拼配，按口味浏览三兄弟的咖啡豆。"],
};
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
const themeButtons = document.querySelectorAll("[data-theme]");
function selectTheme(theme) {
  if (!Object.hasOwn(directions, theme)) return;
  document.documentElement.dataset.direction = theme;
  document.querySelector("#main-title").textContent = directions[theme][0];
  document.querySelector("#hero-description").textContent = directions[theme][1];
  for (const button of themeButtons) button.setAttribute("aria-pressed", String(button.dataset.theme === theme));
}
for (const button of themeButtons) {
  button.addEventListener("click", () => {
    selectTheme(button.dataset.theme);
    const url = new URL(location.href);
    url.searchParams.set("direction", button.dataset.theme);
    history.replaceState(null, "", url);
  });
}
const initialTheme = new URL(location.href).searchParams.get("direction");
if (initialTheme) selectTheme(initialTheme);
const detail = document.querySelector("#detail");
for (const button of document.querySelectorAll("[data-detail]")) {
  button.addEventListener("click", () => {
    const product = button.dataset.detail;
    const image = document.querySelector("#detail-image");
    image.src = "assets/" + product + ".webp";
    image.alt = products[product][0] + "包装";
    document.querySelector("#detail-title").textContent = products[product][0];
    document.querySelector("#detail-note").textContent = products[product][1] + " 当前规格、价格与库存待核实。";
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
