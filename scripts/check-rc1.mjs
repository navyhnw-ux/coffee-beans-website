// Local export only. Hold scripts to reproduce interaction before hydration.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:47308";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const path of ["/os/", "/"]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    await p.route("**/*.js", async (route) => {
      await gate;
      await route.continue();
    });
    await p.goto(base + path, { waitUntil: "commit" });
    const btn = p
      .locator(path === "/" ? ".ccModules button" : ".osSteps button")
      .last();
    await btn.waitFor({ state: "attached" });
    assert(await btn.isDisabled());
    await p.waitForTimeout(1600);
    assert(await btn.isDisabled());
    release();
    await btn.click();
    await p
      .locator(
        (path === "/" ? ".ccModules" : ".osSteps") +
          ' button:last-child[aria-pressed="true"]',
      )
      .waitFor();
    assert.match(
      await p.locator(path === "/" ? ".ccControls" : ".osRead").innerText(),
      /批次溯源/,
    );
    console.log(path, "slow script gate + trace PASS");
    await p.close();
  }
  const p = await b.newPage();
  const urls = new Set([base + "/", base + "/os/", base + "/coffee/"]);
  const external = new Set();
  for (const url of urls) {
    const r = await p.goto(url, { waitUntil: "networkidle" });
    assert(r.ok(), url);
    for (const href of await p
      .locator("a[href]")
      .evaluateAll((links) => links.map((a) => a.href))) {
      const u = new URL(href);
      if (u.origin !== base) {
        external.add(u.protocol + "//" + u.hostname);
        continue;
      }
      if (u.pathname.endsWith("/")) urls.add(base + u.pathname);
      else assert((await p.request.get(href)).ok(), href);
    }
    assert(await p.locator('meta[name="description"]').count(), url);
    assert(await p.locator('meta[property="og:image"]').count(), url);
  }
  console.log("Local pages, links and SEO", urls.size, [...external]);
} finally {
  await b.close();
}
