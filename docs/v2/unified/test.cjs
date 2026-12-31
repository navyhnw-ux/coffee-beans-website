const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const base = process.argv[2] || "http://127.0.0.1:47218";
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    await Promise.all(
      [390, 1440].map(async (width) => {
        const p = await b.newPage({
          viewport: { width, height: width === 390 ? 844 : 900 },
          reducedMotion: "reduce",
        });
        p.setDefaultTimeout(6000);
        const errors = [];
        p.on("pageerror", (e) => errors.push(e.message));
        let revision = 0;
        await p.route("**/api/published", (r) =>
          r.fulfill({
            json: revision === 0 ? { sidamo: { name: "公开版西达摩" } } : {},
          }),
        );
        await p.goto(base, { timeout: 50000 });
        await p.getByText("公开版西达摩", { exact: true }).first().waitFor();
        revision = 1;
        await p.evaluate(() =>
          document.dispatchEvent(new Event("visibilitychange")),
        );
        await p.getByText("西达摩", { exact: true }).first().waitFor();
        const slider = p.locator("input[type=range]");
        await slider.press("Home");
        assert.match(await slider.getAttribute("aria-valuetext"), /^00:00/);
        await slider.press("End");
        assert.match(
          await slider.getAttribute("aria-valuetext"),
          /^11:00，出豆，210/,
        );
        await slider.press("ArrowLeft");
        assert.match(await slider.getAttribute("aria-valuetext"), /^10:59/);
        const detail = p.locator(".open").first();
        await detail.press("Enter");
        assert(
          await p
            .locator("dialog .close")
            .evaluate((el) => el === document.activeElement),
        );
        await p.locator("[aria-label^=商品图片]").press("ArrowRight");
        await p
          .locator(".tab[aria-pressed=true]")
          .getByText("熟豆")
          .or(
            p
              .locator("button.tab[aria-pressed=true]")
              .filter({ hasText: "熟豆" }),
          )
          .first()
          .waitFor();
        await p.keyboard.press("Escape");
        assert(await detail.evaluate((el) => el === document.activeElement));
        for (const index of [1, 2])
          await p.locator(".compare").nth(index).press("Enter");
        await p.locator(".pair button").first().press("Enter");
        await p.locator(".sensory").waitFor();
        assert.equal(await p.locator(".sensory tbody tr").count(), 5);
        assert.equal(
          await p.locator(".sensory td").getByText("暂无评分").count(),
          10,
        );
        await p.keyboard.press("Escape");
        for (const cancel of [true, false]) {
          for (const label of [
            "放行批次",
            "包装入库",
            "下单一袋",
            "门店接单",
            cancel ? "取消订单" : "确认发货",
          ])
            await p
              .locator(".devices button")
              .filter({ hasText: label })
              .click();
          assert(
            (await p.locator(".status").innerText()).includes(
              cancel ? "可售 3" : "可售 2",
            ),
          );
          assert(
            (await p.locator(".trace").innerText()).includes(
              "TB-01-P01 → ORD-001",
            ),
          );
          await p.click(".trace button");
        }
        assert.deepEqual(errors, []);
        console.log(
          width,
          "published fixture + rollback, focus, arrows, escape, compare, cancellation, shipment PASS",
        );
      }),
    );
  } finally {
    await b.close();
  }
})();
