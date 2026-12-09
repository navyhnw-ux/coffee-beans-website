const hero = document.querySelector(".gallery-hero");
const journey = document.querySelector(".journey-grid");
const stage = journey.querySelector(".journey-stage");
const steps = [...journey.querySelectorAll("[data-step]")];
const frames = [...journey.querySelectorAll(".journey-art figure")];
const count = stage.querySelector(".journey-count");
const title = stage.querySelector(".journey-title");
const description = stage.querySelector(".journey-description");
const navigation = stage.querySelector(".journey-jumps");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let activeStep = -1;
let queued = false;

function stickyOffset() {
  return parseFloat(getComputedStyle(stage).top);
}

const jumps = steps.map((step, index) => {
  const button = document.createElement("button");
  const name = step.querySelector("h3").textContent;
  button.type = "button";
  button.textContent = String(index + 1).padStart(2, "0");
  button.setAttribute("aria-label", name);
  button.addEventListener("click", () => {
    const top = journey.getBoundingClientRect().top + scrollY - stickyOffset();
    scrollTo({ top: top + step.offsetTop + 4, behavior: "smooth" });
  });
  navigation.append(button);
  return button;
});

function showStep(index) {
  if (index === activeStep) return;
  frames[activeStep]?.classList.remove("current");
  jumps[activeStep]?.removeAttribute("aria-current");
  const step = steps[index];
  count.textContent = step.querySelector("span").textContent;
  title.textContent = step.querySelector("h3").textContent;
  description.textContent = step.querySelector("p").textContent;
  frames[index].classList.add("current");
  jumps[index].setAttribute("aria-current", "step");
  stage.dataset.stepIndex = String(index + 1);
  for (const line of [title, description]) {
    for (const animation of line.getAnimations()) animation.cancel();
    line.animate([{ opacity: .25, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }], {
      duration: 300,
      easing: "ease-out",
    });
  }
  activeStep = index;
}

function renderScroll() {
  queued = false;
  if (reduceMotion.matches) return;
  const heroBounds = hero.getBoundingClientRect();
  if (heroBounds.bottom > 0) {
    const progress = Math.min(1, Math.max(0, -heroBounds.top / heroBounds.height));
    hero.style.setProperty("--hero-scale", 1.06 + progress * .23);
    hero.style.setProperty("--hero-opacity", 1 - progress * .64);
    hero.style.setProperty("--hero-shift", progress * -38 + "px");
  }
  const bounds = journey.getBoundingClientRect();
  if (bounds.top > innerHeight || bounds.bottom < 0) return;
  const travel = Math.max(0, stickyOffset() - bounds.top);
  const stepHeight = steps[0].offsetHeight;
  if (!stepHeight) return;
  const position = Math.min(steps.length - .001, travel / stepHeight);
  showStep(Math.floor(position));
  journey.style.setProperty("--journey-progress", position / (steps.length - .001));
  journey.style.setProperty("--step-scale", 1 + (position % 1) * .1);
  journey.style.setProperty("--frame-shift", (position % 1) * -8 + "px");
}

function requestRender() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(renderScroll);
}

function syncMotion() {
  journey.classList.toggle("journey-ready", !reduceMotion.matches);
  if (reduceMotion.matches) {
    hero.removeAttribute("style");
    journey.removeAttribute("style");
  } else {
    showStep(0);
    requestRender();
  }
}
addEventListener("scroll", requestRender, { passive: true });
addEventListener("resize", requestRender);
reduceMotion.addEventListener("change", syncMotion);
syncMotion();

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
