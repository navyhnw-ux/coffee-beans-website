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
    image.src = "assets/" + product + ".webp";
    image.alt = (button.dataset.name ?? products[product][0]) + "包装";
    document.querySelector("#detail-title").textContent = button.dataset.name ?? products[product][0];
    document.querySelector("#detail-note").textContent = (button.dataset.note ? button.dataset.origin + "。 " + button.dataset.note : products[product][1]) + " 当前规格、价格与库存待核实。";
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

const filters = document.querySelectorAll("[data-bean-filter]");
for (const filter of filters) {
  filter.addEventListener("click", () => {
    const selected = filter.dataset.beanFilter;
    for (const bean of document.querySelectorAll("[data-bean-kind]")) {
      bean.hidden = selected !== "all" && bean.dataset.beanKind !== selected;
    }
    for (const option of filters) option.setAttribute("aria-pressed", String(option === filter));
  });
}
