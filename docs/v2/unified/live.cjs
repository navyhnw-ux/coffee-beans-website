const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [390, 1440]) {
      const p = await b.newPage({
        viewport: { width, height: width === 390 ? 844 : 900 },
        hasTouch: width === 390,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 80)));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.status());
      });
      const response = p.waitForResponse(
        (r) => r.url().endsWith("/api/published"),
        { timeout: 35000 },
      );
      await p.goto("https://tbcoffee-v2-studio-review.vercel.app/", {
        timeout: 55000,
      });
      assert.equal((await response).status(), 200);
      assert.equal(await p.locator(".products article").count(), 16);
      await p.locator("input").press("End");
      assert.match(await p.locator(".chart b").innerText(), /11:00/);
      for (const label of [
        "放行批次",
        "包装入库",
        "下单一袋",
        "门店接单",
        "确认发货",
      ])
        await p.locator(".devices button").filter({ hasText: label }).click();
      assert((await p.locator(".status").innerText()).includes("可售 2"));
      await p.locator(".trace button").click();
      assert.deepEqual(errors, []);
      console.log(width, "published 200, 16 beans, 11:00, ship and reset PASS");
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
