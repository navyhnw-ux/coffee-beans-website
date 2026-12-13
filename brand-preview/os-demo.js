(() => {
  const batch = "DEMO-A001";
  const steps = [
    { summary: "已收到 10 kg 生豆，等待生产。" },
    { green: 5, summary: "生产领用 5 kg，生豆现存 5 kg。" },
    { loose: 4200, release: "待杯测", summary: "本批产出 4,200 g 熟豆，等待杯测放行。" },
    { release: "已放行", summary: "杯测通过，可以包装。" },
    { loose: 3292, stock: 4, counter: "可以称重", summary: "包装 4 包，每包 227 g，剩余散豆 3,292 g。三端可售库存同步为 4 包。" },
    { stock: 3, scale: 227, counterUnits: 1, delivered: 1, counter: "已交付", summary: "门店称重并交付 1 包，三端可售库存同步为 3 包。" },
    { reserved: 2, mpOrder: "已确认 · 待发货", summary: "小程序订单线下确认，预留 2 包。可售库存变为 1 包，在库仍为 3 包。" },
    { stock: 1, reserved: 0, delivered: 3, mpOrder: "已发货", summary: "小程序订单发货，预留清零，最终在库 1 包，累计出库 3 包。" },
  ];
  const initial = {
    green: 10, loose: 0, stock: 0, reserved: 0, delivered: 0, release: "待烘焙",
    scale: 0, counterUnits: 0, counter: "待商品入库", mpOrder: "暂无订单",
  };
  const states = [];
  for (const step of steps) {
    states.push({ ...(states.at(-1) ?? initial), ...step });
  }

  const controls = [...document.querySelectorAll("#demo-steps button")];
  const fields = [...document.querySelectorAll("[data-demo-field]")];
  const status = document.querySelector("#demo-status");
  const next = document.querySelector("#next");
  const play = document.querySelector("#play");
  const reset = document.querySelector("#reset");
  const lastStep = states.length - 1;
  let index = 0;
  let timer = null;

  function render() {
    const state = states[index];
    const values = {
      batch,
      green: state.green + " kg",
      loose: state.loose + " g",
      available: (state.stock - state.reserved) + " 包",
      balance: state.stock + " / " + state.reserved + " 包",
      delivered: state.delivered + " 包",
      release: state.release,
      scale: state.scale.toFixed(1) + " g",
      counterUnits: state.counterUnits + " 包",
      counter: state.counter,
      mpOrder: state.mpOrder,
    };
    for (const field of fields) {
      field.textContent = values[field.dataset.demoField];
    }
    for (const [step, control] of controls.entries()) {
      if (step === index) control.setAttribute("aria-current", "step");
      else control.removeAttribute("aria-current");
    }
    next.disabled = index === lastStep;
    status.textContent = state.summary;
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = index === lastStep ? "重新播放" : "自动播放";
  }

  function goTo(step) {
    index = step;
    stop();
    render();
  }

  for (const [step, control] of controls.entries()) {
    control.addEventListener("click", () => goTo(step));
  }
  next.addEventListener("click", () => goTo(index + 1));
  reset.addEventListener("click", () => goTo(0));
  play.addEventListener("click", () => {
    if (timer !== null) {
      stop();
      return;
    }
    if (index === lastStep) goTo(0);
    play.textContent = "暂停";
    timer = setInterval(() => {
      index += 1;
      render();
      if (index === lastStep) stop();
    }, 2000);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  render();
})();
