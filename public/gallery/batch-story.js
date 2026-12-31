import { featured, mediaUrl } from "./catalog-data.js";

const steps = [...document.querySelectorAll("#batch-steps li")];
const picture = document.getElementById("batch-image");
const caption = document.getElementById("batch-current");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let active = -1;
let frame;
let visible = false;

function select(index) {
  if (active === index) return;
  active = index;
  const step = steps[index];
  picture.src = mediaUrl(step.dataset.frame);
  caption.textContent = step.querySelector("button").textContent;
  steps.forEach((entry, number) => entry.querySelector("button").setAttribute("aria-pressed", String(index === number)));
  if (!motion.matches) picture.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 220 });
}

function update() {
  if (!visible) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    let index = 0;
    steps.forEach((step, number) => {
      if (step.getBoundingClientRect().top < innerHeight * .73) index = number;
    });
    select(index);
  });
}

steps.forEach((step, index) => step.querySelector("button").addEventListener("click", () => select(index)));
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(document.getElementById("batch-story"));
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update, { passive: true });
select(0);

// A verified record may opt in to a same-origin release film.
if (featured.film) {
  const host = document.getElementById("hero-film");
  const video = Object.assign(document.createElement("video"), {
    src: mediaUrl(featured.film), poster: mediaUrl("hero-small.webp"), playsInline: true, muted: true, controls: true, preload: "none",
  });
  const play = document.createElement("button");
  play.textContent = "播放出豆短片";
  play.className = "season-primary";
  play.type = "button";
  host.append(play);
  const show = () => { if (!video.isConnected) host.prepend(video); };
  play.addEventListener("click", () => { show(); video.play().catch(() => { video.controls = true; }); });
  if (!motion.matches && !navigator.connection?.saveData) {
    show();
    video.play().catch(() => video.remove());
  }
  motion.addEventListener("change", () => { if (motion.matches) video.pause(); });
}
