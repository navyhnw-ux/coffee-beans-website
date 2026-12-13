(() => {
  const preview = new URLSearchParams(location.search).get("cms-preview") === "1";
  const page = location.pathname.split("/").pop() || "index.html";
  const hero = document.querySelector("main .hero");
  const links = document.querySelectorAll(".site-nav nav a, .site-footer a");

  function banner(message) {
    const notice = document.createElement("p");
    notice.textContent = message;
    notice.setAttribute("role", "status");
    Object.assign(notice.style, { background: "#25372a", color: "#fff", padding: "8px 16px", margin: "0" });
    document.body.prepend(notice);
  }

  function text(element, value) {
    if (element && value !== undefined) element.textContent = value;
  }

  function image(element, source, alt) {
    if (!element || !source) return;
    element.referrerPolicy = "no-referrer";
    element.src = source;
    if (alt) element.alt = alt;
  }

  function applyContact(contact) {
    const section = document.querySelector(".studio-contact > div:first-child");
    if (!section || !contact) return;
    text(section.querySelector("h2 + p"), contact.description);
    const methods = [
      ["电子邮箱", contact.email && "mailto:" + contact.email],
      ["微信", contact.wechatUrl],
      ["小红书", contact.xiaohongshuUrl],
    ];
    const list = document.createElement("ul");
    for (const [label, href] of methods) {
      if (!href) continue;
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      link.referrerPolicy = "no-referrer";
      item.append(link);
      list.append(item);
    }
    if (list.childElementCount) section.append(list);
  }

  function applyBeans(beans) {
    if (!beans) return;
    window.tbcoffeeCmsBeans = beans;
    for (const [id, bean] of Object.entries(beans)) {
      const card = document.getElementById(id);
      if (!card?.matches("[data-bean-kind]")) continue;
      const details = card.querySelector("[data-detail]");
      const description = card.querySelector(".bean-copy p");
      const packaging = card.querySelector(".bean-photo-pending img");
      if (bean.name) {
        text(card.querySelector(".bean-copy h3"), bean.name);
        details.dataset.name = bean.name;
        if (packaging) packaging.alt = bean.name + "包装";
      }
      if (bean.notes) {
        const notes = bean.notes.join("、");
        const note = notes ? "风味档案：" + notes : "风味待确认";
        text(description, notes || note);
        details.dataset.note = note + "。";
        details.dataset.flavor = notes;
      }
      image(packaging, bean.packaging);
    }
    for (const card of document.querySelectorAll(".products a[href^='coffee.html#']")) {
      const bean = beans[card.hash.slice(1)];
      if (!bean) continue;
      text(card.querySelector("h3"), bean.name);
      if (bean.notes) text(card.querySelector(".muted"), bean.notes.join(" · ") || "风味待确认");
      image(card.querySelector("img"), bean.packaging, bean.name && bean.name + "包装");
    }
    window.dispatchEvent(new Event("tbcoffee:cms-beans"));
  }

  fetch(preview ? "/api/cms/preview" : "/api/cms/published", { cache: "no-store" })
    .then(async response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    })
    .then(({ content }) => {
      if (preview) banner(content ? "官网 CMS 草稿预览" : "官网 CMS 暂无草稿");
      if (!content) return;
      for (const link of links) {
        const href = link.getAttribute("href");
        text(link, content.nav?.[href]);
        if (preview && /^\w+\.html(?:#[-\w]+)?$/.test(href)) {
          const url = new URL(link.href);
          url.searchParams.set("cms-preview", "1");
          link.href = url.href;
        }
      }
      if (page === "index.html") {
        text(hero?.querySelector("h1"), content.home?.title);
        text(hero?.querySelector("h1 + p"), content.home?.description);
        image(hero?.querySelector("img"), content.home?.heroImage);
      }
      if (page === "os.html") {
        text(hero?.querySelector("h1"), content.os?.title);
        text(hero?.querySelector("[data-cms-os-description]") ?? hero?.querySelector("h1 + p"), content.os?.description);
        text(document.querySelector("[data-cms-demo-description]"), content.os?.demoDescription);
      }
      if (page === "membership.html" && content.os?.trialEnabled === true) {
        const application = document.querySelector("[data-cms-os-application]");
        if (application) {
          application.href = "https://app.tbcoffeeos.com/login?mode=register&next=%2Fsettings%2Faccount";
          text(application, "注册并提交入驻申请");
          text(document.querySelector("[data-cms-os-trial-description]"),
            "创建账号、验证邮箱，再在个人中心提交入驻申请。审核通过后可开启工作室试用。");
        }
      }
      applyContact(content.contact);
      applyBeans(content.beans);
    })
    .catch(() => {
      if (preview) banner("草稿读取失败。请确认已登录官网 CMS。");
    });
})();
