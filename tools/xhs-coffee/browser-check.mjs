import { chromium, webkit } from 'playwright';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const variant=process.env.RELEASE_VARIANT||'web';
const allowed=new Map([['/','index.html'],['/index.html','index.html'],['/style.css','style.css'],['/app.mjs','app.mjs'],['/core.mjs','core.mjs'],['/archive.mjs','archive.mjs']]);
if(variant==='standalone')allowed.set('/','release-web/coffee-tool-standalone.html');
if(variant==='xhs'){allowed.clear();for(const f of ['index.html','app.js','style.css','icon.svg'])allowed.set('/'+f,'release-xhs/'+f);allowed.set('/','release-xhs/index.html')}
const server=createServer(async(req,res)=>{const f=allowed.get(req.url);if(!f){res.writeHead(404);res.end();return}try{const b=await readFile(new URL(f,import.meta.url));res.writeHead(200,{'Content-Type':/\.m?js$/.test(f)?'text/javascript':f.endsWith('.svg')?'image/svg+xml':f.endsWith('.css')?'text/css':'text/html; charset=utf-8'});res.end(b)}catch{res.writeHead(500);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser;
try{
const engine=process.env.BROWSER_ENGINE==='webkit'?webkit:chromium;
browser=await engine.launch({headless:true,...(engine===chromium&&process.env.COFFEE_CHROMIUM?{executablePath:process.env.COFFEE_CHROMIUM}:{})});
for(const width of [320,390,430,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},acceptDownloads:true});const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));if(variant==='xhs'){
 await page.addInitScript(()=>{
  Object.defineProperty(window,'localStorage',{get(){throw Error('Browser storage forbidden in host test')}});
  const store=window.sessionStorage;
  window.__nativeCalls=[];
  window.xhs={launchOptions:{miniToolEnv:{buildVersion:9560001}},miniTool:{
   async getStorage({key}){return {errMsg:'getStorage:ok',data:store.getItem(key)||''}},
   async setStorage({key,data}){store.setItem(key,data);return {errMsg:'setStorage:ok'}},
   async saveImageToPhotosAlbum(args){window.__nativeCalls.push(['save',args]);return {errMsg:'saveImageToPhotosAlbum:ok'}},
   async postNote(args){window.__nativeCalls.push(['post',args]);return {errMsg:'postNote:ok'}}
  }};
 });
}
await page.goto(url);
assert.equal(await page.locator('.edition').innerText(),variant==='xhs'?'06':'05');
assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.locator('#roastMetrics strong').first().waitFor();
assert.match(await page.locator('#roastMetrics').innerText(),/14.3%/);
await page.locator('[data-tab=brew]').click();await page.locator('#brewMode').selectOption('espresso');assert.match(await page.locator('#brewMetrics').innerText(),/36 g/);
await page.locator('#brewMode').selectOption('iced');assert.match(await page.locator('#brewMetrics').innerText(),/96 g/);assert.match(await page.locator('#brewMetrics').innerText(),/144 g/);
await page.locator('[data-tab=taste]').click();await page.locator('#tasteForm [name=bean]').fill('测试豆');await page.locator('#chips button').first().click();await page.locator('#flavorFamilies button').nth(1).click();await page.locator('#chips button').first().click();assert.match(await page.locator('#selectedFlavors').innerText(),/柑橘.*花香/);await page.locator('#tasteForm button.primary').click();await page.locator('#notesList').getByText('测试豆',{exact:true}).waitFor();assert.match(await page.locator('#notesList').innerText(),/测试豆/);
await page.locator('[data-tab=roast]').click();await page.locator('summary').filter({hasText:'导入真实烘焙曲线'}).click();await page.locator('#sampleCurve').click();await page.locator('#curveCursor').fill('30');assert.match(await page.locator('#curveReadout').innerText(),/5:00/);
await page.locator('#roastForm [name=bean]').fill('测试批次');await page.locator('#saveBatch').click();assert.match(await page.locator('#batchStatus').innerText(),/示例曲线/);
await page.locator('#csv').fill('time_s,bt\n0,100\n30,120\n60,145');await page.locator('#importCurve').click();await page.locator('#saveBatch').click();await page.waitForFunction(()=>document.getElementById('batchStatus').textContent.includes('已保存'));assert.match(await page.locator('#batchStatus').innerText(),/已保存/);
await page.locator('summary').filter({hasText:'两锅曲线对比'}).click();await page.locator('#compareCsv').fill('time_s,bt\n0,100\n30,125\n60,150');await page.locator('#compareRun').click();assert.match(await page.locator('#compareMetrics').innerText(),/\+5 °C/);
await page.reload();await page.locator('#roastMetrics strong').first().waitFor();await page.waitForFunction(()=>document.getElementById('batchCount').textContent.includes('1'));assert.match(await page.locator('#batchCount').innerText(),/1/);
await page.locator('[data-tab=taste]').click();assert.match(await page.locator('#notesList').innerText(),/测试豆/);
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
await page.locator('#poster').click();await page.locator('#posterPreview').waitFor({state:'visible'});await page.locator('#posterPreview').evaluate(img=>img.decode());assert.equal(await page.locator('#posterPreview').evaluate(img=>img.naturalWidth),1080);assert.equal(await page.locator('#posterPreview').evaluate(img=>img.naturalHeight),1440);assert.equal(await page.locator('#posterCanvas').evaluate(c=>c.width),1080);assert.equal(await page.locator('#posterCanvas').evaluate(c=>c.height),1440);
if(variant==='xhs'){
 assert.equal(await page.locator('input[type=file]').count(),0);
 page.once('dialog',d=>d.dismiss());
 await page.locator('#savePoster').click();
 assert.equal(await page.evaluate(()=>window.__nativeCalls.length),0);
 page.once('dialog',d=>d.accept());
 await page.locator('#savePoster').click();await page.waitForFunction(()=>document.getElementById('shareStatus').textContent.includes('已保存到相册'));
 await page.locator('#sharePoster').click();await page.waitForFunction(()=>document.getElementById('shareStatus').textContent.includes('发布流程已结束'));
 const calls=await page.evaluate(()=>window.__nativeCalls.map(c=>[c[0],c[0]==='save'?c[1].filePath.slice(0,22):c[1].mediaInfo.image_resources[0].url.slice(0,22)]));assert.deepEqual(calls,[['save','data:image/png;base64,'],['post','data:image/png;base64,']]);
 await page.locator('[data-tab=roast]').click();await page.locator('#exportBatches').click();assert(await page.locator('#backupText').isVisible());assert.match(await page.locator('#backupText').inputValue(),/测试批次/);
 await page.evaluate(()=>{window.xhs.miniTool.setStorage=async()=>({errMsg:'setStorage:fail'})});
 await page.locator('#roastForm [name=bean]').fill('未确认批次');await page.locator('#saveBatch').click();await page.waitForFunction(()=>document.getElementById('batchStatus').textContent.includes('未确认保存'));
 assert.match(await page.locator('#batchCount').innerText(),/1/);
}
assert.deepEqual(errors,[]);await ctx.close();console.log(variant+' '+engine.name()+' viewport passed: '+width);
}
}finally{await browser?.close();await new Promise(r=>server.close(r))}
