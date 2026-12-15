const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const run of [1, 2, 3, 4])
      for (const width of [390, 1440]) {
        const ctx = await b.newContext({
          viewport: { width, height: width === 390 ? 844 : 900 },
          hasTouch: width === 390,
        });
        const p = await ctx.newPage();
        await p.addInitScript(() => {
          window.m = { lcp: 0, cls: 0, blocking: [] };
          for (const type of [
            "longtask",
            "largest-contentful-paint",
            "layout-shift",
          ])
            new PerformanceObserver((l) =>
              l.getEntries().forEach((v) => {
                if (type === "longtask")
                  m.blocking.push([v.startTime, v.duration]);
                if (type === "largest-contentful-paint") m.lcp = v.startTime;
                if (type === "layout-shift" && !v.hadRecentInput)
                  m.cls += v.value;
              }),
            ).observe({ type, buffered: true });
        });
        await p.goto("https://tbcoffee-v2-studio-review.vercel.app/", {
          waitUntil: "load",
          timeout: 60000,
        });
        await p.waitForTimeout(2600);
        const result = await p.evaluate(() => {
          let fcp = performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime;
          return {
            ttfb: Math.round(
              performance.getEntriesByType("navigation")[0].responseStart,
            ),
            fcp,
            lcp: m.lcp,
            cls: m.cls,
            blockingAfterFcp: m.blocking
              .filter(([t]) => t >= fcp)
              .reduce((s, [, d]) => s + d - 50, 0),
            resources: performance
              .getEntriesByType("resource")
              .map((r) => [
                r.name.split("/").pop(),
                Math.round(r.startTime),
                Math.round(r.responseEnd),
                r.transferSize,
              ]),
          };
        });
        fs.writeFileSync(
          "timing-" + width + "-" + run + ".json",
          JSON.stringify(result, null, 2),
        );
        console.log(
          width,
          run,
          result.ttfb,
          result.lcp,
          result.cls,
          result.blockingAfterFcp,
        );
        if (run === 1)
          await p.screenshot({ path: "web" + width + ".jpg", quality: 92 });
        await ctx.close();
      }
  } finally {
    await b.close();
  }
})();
