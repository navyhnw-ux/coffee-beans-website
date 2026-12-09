const hero = document.querySelector(".gallery-hero");
const journey = document.querySelector(".journey-grid");
const steps = [...document.querySelectorAll("[data-step]")];
const frames = [...document.querySelectorAll(".journey-art figure")];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let activeStep = 0;
let queued = false;

function renderScroll() {
  queued = false;
  if (reduceMotion.matches) {
    hero.removeAttribute("style");
    journey.removeAttribute("style");
    frames[activeStep].classList.remove("current");
    activeStep = 0;
    frames[0].classList.add("current");
    return;
  }
  const heroBounds = hero.getBoundingClientRect();
  if (heroBounds.bottom > 0) {
    const progress = Math.min(1, Math.max(0, -heroBounds.top / heroBounds.height));
    hero.style.setProperty("--hero-scale", 1 + progress * .08);
    hero.style.setProperty("--hero-opacity", 1 - progress * .75);
    hero.style.setProperty("--hero-shift", progress * -26 + "px");
  }
  const bounds = journey.getBoundingClientRect();
  if (bounds.top > innerHeight || bounds.bottom < 0) return;
  const marker = innerHeight * .63;
  const next = steps.reduce((index, step, i) => step.getBoundingClientRect().top < marker ? i : index, 0);
  const step = steps[next].getBoundingClientRect();
  const progress = Math.min(1, Math.max(0, (marker - step.top) / step.height));
  if (next !== activeStep) {
    frames[activeStep].classList.remove("current");
    frames[next].classList.add("current");
    activeStep = next;
  }
  journey.style.setProperty("--journey-progress", (next + progress) / steps.length);
  journey.style.setProperty("--step-scale", 1 + progress * .04);
}

function requestRender() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(renderScroll);
  }
}
addEventListener("scroll", requestRender, { passive: true });
addEventListener("resize", requestRender);
reduceMotion.addEventListener("change", requestRender);
requestRender();

const flavorButtons = [...document.querySelectorAll("[data-flavor-key]")];
const flavorCopy = document.querySelector("#flavor-copy");
const flavorMatches = document.querySelector("#flavor-matches");
let flavorData;
for (const button of flavorButtons) {
  button.addEventListener("click", async () => {
    for (const option of flavorButtons) option.setAttribute("aria-pressed", String(option === button));
    flavorCopy.textContent = button.dataset.copy;
    flavorMatches.textContent = "正在读取风味档案…";
    try {
      flavorData ??= fetch("gallery-flavors.json").then(response => {
        if (!response.ok) throw new Error("档案加载失败");
        return response.json();
      }).catch(error => {
        flavorData = undefined;
        throw error;
      });
      const beans = await flavorData;
      if (button.getAttribute("aria-pressed") !== "true") return;
      const notes = button.dataset.notes.split("、").filter(Boolean);
      const matches = beans.filter(bean => bean.notes.some(note => notes.includes(note)));
      flavorMatches.replaceChildren(...matches.map(bean => {
        const link = document.createElement("a");
        link.href = "coffee.html#" + bean.id;
        link.textContent = bean.name;
        return link;
      }));
      if (!matches.length) flavorMatches.textContent = "暂无已确认的对应风味档案。";
    } catch {
      if (button.getAttribute("aria-pressed") === "true") flavorMatches.textContent = "暂时无法读取风味档案。";
    }
  });
}
