// Exercise the compiled site against a real disposable localhost CMS. No production credentials.
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname,resolve,sep} from "node:path";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {publicFields} from "../v2/app/projection.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const cms="http://127.0.0.1:47301",site="http://127.0.0.1:47302";
const ids=JSON.parse(await readFile("v2/app/ids.json","utf8"));
const root=resolve("v2/out");
const server=createServer(async(req,res)=>{
 try{
 const path=decodeURIComponent(new URL(req.url,site).pathname);
 if(path==="/api/published"){
 const r=await fetch(cms+"/api/cms/published",{redirect:"error"});
 assert.equal(r.status,200)
 res.setHeader("Content-Type","application/json")
 res.setHeader("Cache-Control","no-store")
 return res.end(JSON.stringify(publicFields(await r.json(),ids)))
 }
 const file=resolve(root,"."+path+(path.endsWith("/")?"index.html":""));
 if(!file.startsWith(root+sep))throw Error()
 const data=await readFile(file)
 res.setHeader("Content-Type",({".html":"text/html;charset=utf-8",".js":"text/javascript",".css":"text/css",".webp":"image/webp",".jpg":"image/jpeg"})[extname(file)]||"text/plain")
 res.end(data)
 }catch{res.writeHead(404).end()}
})
await new Promise((yes,no)=>server.once("error",no).listen(47302,"127.0.0.1",yes))
const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:"chrome"})
try{
const admin=await b.newPage({viewport:{width:390,height:844}})
const shop=await b.newPage({viewport:{width:390,height:844}})
const errors=[]
for(const p of [admin,shop]){
 p.setDefaultTimeout(25000)
 p.on("pageerror",e=>errors.push(e.message))
}
admin.on("dialog",d=>d.accept())
await admin.goto(cms+"/cms")
const click=async name=>admin.getByRole("button",{name,exact:true}).click()
const fill=async (name,value)=>admin.locator('[name="'+name+'"]').fill(value)
await fill("email","publisher@example.invalid")
await fill("password",(await readFile(process.argv[2],"utf8")).trim())
await click("登录官网 CMS")
await admin.getByPlaceholder("英文小写、数字、连字符").fill("atelier")
await click("新增豆款")
await admin.locator("summary").filter({hasText:"coffee-atelier"}).click()
await admin.locator('[name="coffee-atelier-kind"]').selectOption("单品")
const name="隔离验收第十七款"
for(const [key,value] of Object.entries({name,spec:"100g",price:"35.25",origin:"验收",process:"隔离测试",packaging:"assets/sidamo-packaging.webp",beans:"assets/sidamo-beans.webp",cupping:"assets/sidamo-cupping.webp"}))await fill("coffee-atelier-"+key,value)
await fill("home-title","隔离验收首页")
await fill("journal-entries","隔离日志｜仅在本地验收")
await fill("nav-coffee.html","豆单验收")
await click("保存草稿")
await admin.getByText("草稿已保存",{exact:true}).waitFor()
await click("预览 V2 已保存草稿")
const preview=admin.frameLocator("iframe")
await preview.locator(".ccGrid .ccWork").first().waitFor()
assert.equal(await preview.locator(".ccGrid .ccWork").count(),7)
await admin.getByLabel("预览页面").selectOption("archive/")
await preview.locator("#coffee-atelier").waitFor()
assert.equal(await preview.locator(".products article").count(),17)
await shop.goto(site+"/archive/")
await shop.locator(".open").first().waitFor()
assert.equal(await shop.locator(".open").count(),16)
if(process.env.QA_DIR){
 await admin.locator("iframe").scrollIntoViewIfNeeded()
 await admin.screenshot({path:process.env.QA_DIR+"/draft.jpg"})
}
await click("发布草稿")
await admin.getByText("已发布",{exact:true}).waitFor()
const refresh=async()=>shop.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")))
await refresh()
await shop.locator("#coffee-atelier .open").click()
await shop.locator(".product .facts").waitFor()
assert((await shop.locator(".facts").innerText()).includes("35.25"))
assert.equal(await shop.locator(".product img").count(),3)
if(process.env.QA_DIR)await shop.screenshot({path:process.env.QA_DIR+"/item.jpg",fullPage:true})
await shop.goto(site+"/journal/")
await shop.getByText("隔离日志",{exact:true}).waitFor()
await shop.goto(site+"/")
await shop.getByText("隔离验收首页",{exact:true}).waitFor()
await shop.goto(site+"/bean/?id=coffee-atelier")
await shop.locator(".facts").waitFor()
await admin.locator("summary").filter({hasText:name}).click()
await admin.locator('[name="coffee-atelier-hidden"]').check()
await click("保存草稿")
await admin.getByText("草稿已保存",{exact:true}).waitFor()
await click("发布草稿")
await admin.getByText("已发布",{exact:true}).waitFor()
await refresh()
await shop.getByText("当前暂无可展示的豆款。").waitFor()
await admin.getByRole("button",{name:"回滚至此"}).first().click()
await admin.getByText("已回滚",{exact:true}).waitFor()
await refresh()
await shop.locator(".facts").waitFor()
assert.equal(await shop.evaluate(()=>document.body.scrollWidth),390)
assert.deepEqual(errors,[])
console.log("390px PASS: publisher login, V2 draft 17 / public 16, publish, dynamic detail, gallery, journal, home, unlist, rollback")
}finally{await b.close();server.close()}
