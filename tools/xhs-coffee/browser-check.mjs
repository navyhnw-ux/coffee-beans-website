import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const allowed=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/app.mjs','app.mjs'],['/core.mjs','core.mjs'],['/archive.mjs','archive.mjs']]);
const server=createServer(async(req,res)=>{const f=allowed.get(req.url);if(!f){res.writeHead(404);res.end();return}try{const b=await readFile(new URL(f,import.meta.url));res.writeHead(200,{'Content-Type':f.endsWith('.mjs')?'text/javascript':f.endsWith('.css')?'text/css':'text/html; charset=utf-8'});res.end(b)}catch{res.writeHead(500);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser;
try{
const engine=process.env.BROWSER_ENGINE==='webkit'?webkit:chromium;
browser=await engine.launch({headless:true});
for(const width of [320,390,430,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},acceptDownloads:true});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
await page.locator('#roastMetrics strong').first().waitFor();
assert.match(await page.locator('#roastMetrics').innerText(),/14.3%/);
await page.locator('[data-tab=brew]').click();await page.locator('#brewMode').selectOption('espresso');assert.match(await page.locator('#brewMetrics').innerText(),/36 g/);
await page.locator('#brewMode').selectOption('iced');assert.match(await page.locator('#brewMetrics').innerText(),/96 g/);assert.match(await page.locator('#brewMetrics').innerText(),/144 g/);
await page.locator('[data-tab=taste]').click();await page.locator('#tasteForm [name=bean]').fill('测试豆');await page.locator('#chips button').first().click();await page.locator('#flavorFamilies button').nth(1).click();await page.locator('#chips button').first().click();assert.match(await page.locator('#selectedFlavors').innerText(),/柑橘.*花香/);await page.locator('#tasteForm button.primary').click();assert.match(await page.locator('#notesList').innerText(),/测试豆/);
await page.locator('[data-tab=roast]').click();await page.locator('summary').filter({hasText:'导入真实烘焙曲线'}).click();await page.locator('#sampleCurve').click();await page.locator('#curveCursor').fill('30');assert.match(await page.locator('#curveReadout').innerText(),/5:00/);
await page.locator('#roastForm [name=bean]').fill('测试批次');await page.locator('#saveBatch').click();assert.match(await page.locator('#batchStatus').innerText(),/示例曲线/);
await page.locator('#csv').fill('time_s,bt\n0,100\n30,120\n60,145');await page.locator('#importCurve').click();await page.locator('#saveBatch').click();assert.match(await page.locator('#batchStatus').innerText(),/已保存/);
await page.locator('summary').filter({hasText:'两锅曲线对比'}).click();await page.locator('#compareCsv').fill('time_s,bt\n0,100\n30,125\n60,150');await page.locator('#compareRun').click();assert.match(await page.locator('#compareMetrics').innerText(),/\+5 °C/);
await page.reload();await page.locator('#roastMetrics strong').first().waitFor();assert.match(await page.locator('#batchCount').innerText(),/1/);
await page.locator('[data-tab=taste]').click();assert.match(await page.locator('#notesList').innerText(),/测试豆/);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
await page.locator('#poster').click();await page.locator('#posterPreview').waitFor({state:'visible'});await page.locator('#posterPreview').evaluate(img=>img.decode());assert.equal(await page.locator('#posterPreview').evaluate(img=>img.naturalWidth),1080);assert.equal(await page.locator('#posterPreview').evaluate(img=>img.naturalHeight),1440);assert.equal(await page.locator('#posterCanvas').evaluate(c=>c.width),1080);assert.equal(await page.locator('#posterCanvas').evaluate(c=>c.height),1440);
assert.deepEqual(errors,[]);await ctx.close();console.log(engine.name()+' viewport passed: '+width);
}
}finally{await browser?.close();await new Promise(r=>server.close(r))}
