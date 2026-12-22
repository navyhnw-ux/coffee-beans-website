// Run with Playwright installed against an isolated local static export.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const origin = process.argv[2] || "http://127.0.0.1:47308";
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
  throw Error("Use an isolated local export");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  for (const width of [1440, 390, 320, 768, 1024, 1280]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 1440 ? 900 : 844 },
      hasTouch: width <= 768,
      reducedMotion: "reduce",
    });
    const errors = [],
      writes = [];
    p.setDefaultTimeout(7000);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.method() !== "GET") writes.push(r.method());
    });
    const $ = (selector) => p.locator(selector);
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const visit = async (path) => {
      await p.goto(origin + path, { waitUntil: "networkidle" });
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    };
    const contents = (selector) => $(selector).innerText();
    await visit("/");
    await $('.ccPortfolio[aria-busy="false"]').waitFor();
    assert.equal(await $(".ccPortfolio .ccWork").count(), 7);
    if (width <= 768) {
      await click("展开菜单");
      assert(await $(".ccMast nav").isVisible());
      await click("关闭菜单");
    }
    await click("下一张");
    assert.match(await contents(".ccCapture"), /熟豆/);
    await click("上一张");
    await $(".ccIntro a").click();
    await p.waitForURL("**/#collection");
    assert.equal(
      await p.evaluate(
        () =>
          getComputedStyle(document.querySelector(".ccFilm img")).animationName,
      ),
      "none",
    );
    await $(".ccProcess button").nth(1).click();
    assert.equal(await $(".ccFamilies button").count(), 6);
    await click("柑橘");
    assert.equal(await $(".ccRows>div").count(), 1);
    assert.match(await contents(".ccRows"), /耶加雪菲/);
    await click("清除筛选");
    await click("专业选豆");
    await p.getByLabel("风味倾向").selectOption("茉莉花");
    assert.equal(await $(".ccRows>div").count(), 1);
    await click("清除筛选");
    const firstRow = $(".ccRows button").first();
    const rowTop = await firstRow.evaluate(
      (el) => el.getBoundingClientRect().top + scrollY,
    );
    await firstRow.click();
    assert(
      Math.abs(
        (await firstRow.evaluate(
          (el) => el.getBoundingClientRect().top + scrollY,
        )) - rowTop,
      ) < 1,
    );
    assert.equal(await $(".ccCompare").isVisible(), false);
    await $(".ccRows button").nth(1).click();
    assert.equal(await $(".ccCompare tr").count(), 6);
    if (width <= 390)
      assert.equal(
        await $(".ccCompare tbody tr")
          .first()
          .evaluate((el) => getComputedStyle(el).display),
        "grid",
      );
    await click("清空对比 ×");
    await click("放大界面记录");
    await p.keyboard.press("Escape");
    await click("生熟豆库存");
    await $(".ccControls .ccCTA").click();
    await click("iPad 称重结算");
    await $(".ccControls select").selectOption("150");
    await $(".ccControls .ccCTA").click();
    assert.match(await contents(".ccControls"), /可售 4/);
    await $(".ccControls .ccCTA").click();
    assert.match(await contents(".ccControls"), /预留 1/);
    await click("取消订单");
    assert.match(await contents(".ccControls"), /可售 4/);
    await click("重置批次");
    for (let i = 0; i < 5; i++) await $(".ccControls .ccCTA").click();
    await click("批次溯源");
    assert.match(await contents(".ccControls"), /TB-02-P01 → ORD-002/);
    await $(".ccTools input").first().fill("20");
    assert.match(await contents("output"), /300.0/);
    await visit("/coffee/");
    assert.equal(await $(".ccGrid .ccWork").count(), 7);
    await $(".ccWork").first().click();
    await $(".ccSpecs button").nth(1).click();
    assert.match(await contents(".ccMoney"), /66.00/);
    await click("查看图片 2");
    await $(".ccRoute button").nth(2).click();
    assert.match(await contents(".ccRoute"), /轨迹示意 · 非实测/);
    assert.match(await $(".ccMainPhoto").getAttribute("src"), /beans/);
    await click("加入购物袋");
    await click("增加");
    assert.match(await contents(".ccDrawer"), /132.00/);
    await click("关闭 ×");
    await p.reload({ waitUntil: "networkidle" });
    await $(".ccBag").click();
    assert.match(await contents(".ccDrawer"), /132.00/);
    await click("减少");
    await click("减少");
    assert.match(await contents(".ccDrawer"), /还没有/);
    await visit("/product/blind-box/");
    assert.match(await contents(".ccSpecs"), /18g×4 包/);
    assert.match(await contents(".ccMoney"), /19.90/);
    await visit("/os/");
    assert.equal(await $(".ccMast .ccLogo").count(), 1);
    assert.equal(await $(".osSteps button").count(), 7);
    for (let i = 0; i < 7; i++) {
      const btn = $(".osSteps button").nth(i);
      await btn.click();
      assert((await contents(".osRead")).includes(await btn.innerText()));
      await $(".osIntro img").evaluate((im) => im.decode());
      assert.equal(await p.evaluate(() => document.body.scrollWidth), width);
    }
    assert.equal(
      await $(".osSteps button")
        .last()
        .evaluate((el) => getComputedStyle(el).textDecorationLine),
      "none",
    );
    if (width <= 390)
      assert(
        await $(".osIntro img").evaluate(
          (im) =>
            im.clientWidth >= innerWidth - 44 &&
            getComputedStyle(im).objectFit === "cover",
        ),
      );
    await click("查看界面原图");
    assert(await $(".osStory dialog img").isVisible());
    await p.keyboard.press("Escape");
    assert.match(await contents(".osPlans"), /2998/);
    assert.equal(await $(".osPlans article").count(), 4);
    assert.equal((await $("#os .toolbar button").count()) >= 5, true);
    await visit("/trace/");
    await p.getByLabel("模拟包装编号").fill("TB-01-P01");
    await click("查看档案 →");
    assert.match(await contents(".roastLine"), /杯测 · 包装/);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    console.log(
      width,
      "PASS navigation / reduced motion / filters / compare / OS inventory, cancellation and dispatch / recipe / SKU / bag persistence / seven stages / plans / trace / no writes",
    );
    await p.close();
  }
  const p = await browser.newPage({ reducedMotion: "reduce" });
  await p.route("**/api/published", (r) =>
    r.fulfill({
      json: {
        kitano: { listed: false },
        sidamo: { process: "隔离处理法" },
        site: { home: { heroVideo: "https://example.invalid/a.mp4" } },
      },
    }),
  );
  await p.goto(origin, { waitUntil: "networkidle" });
  await p.locator('.ccPortfolio[aria-busy="false"]').waitFor();
  assert.equal(await p.locator("video").count(), 0);
  assert.equal(await p.locator(".ccPortfolio .ccWork").count(), 6);
  await p.getByRole("button", { name: "专业选豆" }).click();
  await p.getByLabel("处理法").selectOption("隔离处理法");
  assert.equal(await p.locator(".ccRows>div").count(), 1);
  await p.goto(origin + "/product/kitano/", { waitUntil: "networkidle" });
  await p.getByText("本款已下架。", { exact: false }).waitFor();
  assert.equal(await p.locator(".ccSpecs").count(), 0);
  await p.route("**/api/retail**", (r) =>
    r.fulfill({ json: { skuState: { rock_blend_1_227: "out_of_stock" } } }),
  );
  await p.goto(origin + "/product/rock-blend-1/", { waitUntil: "networkidle" });
  await p.getByText(/已售罄/).waitFor();
  assert(await p.getByRole("button", { name: "加入购物袋" }).isDisabled());
  console.log(
    "Synthetic CMS process, delisting, reduced video and sold out PASS",
  );
} finally {
  await browser.close();
}
