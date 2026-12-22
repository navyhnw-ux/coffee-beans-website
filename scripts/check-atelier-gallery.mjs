// Against a local static export only. No CMS or OS credentials or writes.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import menu from "../v2/app/menu.json" with { type: "json" };
const base = "http://127.0.0.1:47308";
const slugs = {
  rock_blend_1: "rock-blend-1", rock_blend_2: "rock-blend-2",
  spark_blend: "spark-blend", kitano_blend: "kitano",
  ethiopia_sidama: "sidamo", ethiopia_yirgacheffe: "yirgacheffe",
  blind_box: "blind-box",
};
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true, reducedMotion:"reduce"});
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", err => errors.push(err.message));
  page.on("request", r => { if(r.method() !== "GET") errors.push(r.method()); });
  let cms = {}, retail = {catalogStatus:"unavailable"};
  await page.route("**/api/published", r => r.fulfill({json:cms}));
  await page.route("**/api/retail?*", r => r.fulfill({json:retail}));
  await page.goto(base + "/coffee/");
  const covers = page.locator(".ccWork .ccPicture img:first-child");
  await covers.first().waitFor();
  assert.equal(await covers.count(), 7);
  const main = page.locator(".ccEnlarge img");
  for(const {productId, skus} of menu) {
    const link = page.locator("#" + slugs[productId] + " .ccPicture img").first();
    await link.scrollIntoViewIfNeeded();
    await link.evaluate(img => img.decode());
    assert.equal(await link.getAttribute("src"), "/atelier/" + productId + "/pack.webp");
  }
  for (const {productId, skus} of menu) {
    await page.goto(base + "/product/" + slugs[productId] + "/");
    await main.waitFor();
    const thumbs = page.locator(".ccThumbs button");
    assert.equal(await thumbs.count(),6);
    for(let i = 0; i < 6; i++) {
      await thumbs.nth(i).click();
      await main.evaluate(img => img.decode());
      assert.equal(await main.getAttribute("src"), "/atelier/" + productId + "/0" + (i+1) + ".webp");
    }
    for(const [i,sku] of skus.entries()) {
      await page.locator(".ccSpecs button").nth(i).click();
      assert((await page.locator(".ccMoney").innerText()).includes("¥"+(sku.priceMinor/100).toFixed(2)));
    }
    assert((await page.locator(".ccDetail [role=status]").innerText()).includes("库存待确认"));
  }
  await page.locator(".ccEnlarge").click();
  const zoom = page.locator(".ccZoom");
  assert(await zoom.evaluate(d => d.scrollWidth <= d.clientWidth));
  await zoom.getByText("放大",{exact:true}).click();
  assert(await zoom.evaluate(d => d.scrollWidth > d.clientWidth));
  await zoom.getByText("下一张").click();
  assert(await zoom.evaluate(d => d.scrollWidth <= d.clientWidth));
  await page.keyboard.press("Escape");
  const touch = await page.context().newCDPSession(page);
  await page.locator(".ccEnlarge").scrollIntoViewIfNeeded();
  const rect = await page.locator(".ccEnlarge").boundingBox();
  for(const [type, xs] of [["touchStart",[262]],["touchMove",[104]],["touchEnd",[]]]) {
    await touch.send("Input.dispatchTouchEvent",{type,touchPoints:xs.map(x => ({x,y:rect.y+100}))});
  }
  await page.waitForSelector('.ccThumbs button:nth-child(2)[aria-pressed=true]');
  assert.equal(await zoom.isVisible(),false);
  retail = {images:Array.from({length:6},(_,i)=>"/atelier/kitano_blend/0"+(i+1)+".webp?os")};
  await page.goto(base+"/product/kitano/");
  await page.waitForSelector('.ccEnlarge img[src$="?os"]');
  await page.route("**/*?os",r=>r.abort());
  await page.reload();
  await page.waitForSelector('.ccEnlarge img[src$="01.webp"]');
  await page.route("**/atelier/kitano_blend/02.webp",r=>r.abort());
  await page.locator(".ccThumbs button").nth(1).click();
  await page.waitForSelector('.ccEnlarge img[src="/stage-4.webp"]');
  cms = {kitano:{packaging:"/hero.webp"}, "blind-box":{listed:false}};
  await page.goto(base+"/coffee/");
  await page.waitForSelector('#kitano .ccPicture img[src="/hero.webp"]');
  assert.equal(await covers.count(),6);
  assert.deepEqual(errors,[]);
  console.log("PASS 7 covers, 42 plates, 19 SKUs, zoom, swipe, remote + local fallback, CMS override and delisting");
} finally {await browser.close();}
