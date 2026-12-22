import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [baseUrl, editorSecretFile, publisherSecretFile] = process.argv.slice(2);
if (!baseUrl || !editorSecretFile || !publisherSecretFile) {
  throw new Error("Usage: node scripts/check-cms.mjs http://127.0.0.1:PORT EDITOR_PASSWORD_FILE PUBLISHER_PASSWORD_FILE");
}
const base = new URL(baseUrl);
if (base.protocol !== "http:" || !["127.0.0.1", "localhost"].includes(base.hostname)) {
  throw new Error("The CMS acceptance script requires an isolated localhost instance.");
}
const editorSecret = (await readFile(editorSecretFile, "utf8")).trim();
const publisherSecret = (await readFile(publisherSecretFile, "utf8")).trim();
const mutation = { "x-website-cms": "1", "content-type": "application/json" };
const fakeAdminCookie = "admin_session=shop-admin-cookie";
let checks = 0;

async function check(path, status, { cookie, body, method = "GET", marker = true } = {}) {
  const response = await fetch(new URL(path, base), {
    method,
    headers: {
      ...(method !== "GET" && marker && mutation),
      ...(cookie && { cookie }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json();
  assert.equal(response.status, status, `${method} ${path}: ${JSON.stringify(payload)}`);
  assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  checks++;
  return { payload, cookie: response.headers.get("set-cookie")?.split(";")[0] };
}
const post = (path, status, cookie, body) => check(path, status, { cookie, body, method: "POST" });

await check("/api/cms", 401, { cookie: fakeAdminCookie });
await check("/api/cms/preview", 401);
await check("/api/cms", 403, { method: "POST", marker: false, body: {} });
const { payload: initial } = await check("/api/cms/published", 200);
assert(initial.content === null, "Use a fresh acceptance database.");
await post("/api/cms/auth", 401, null, { email: "editor@example.invalid", password: "invalid password" });
const { cookie: editor } = await post("/api/cms/auth", 200, null,
  { email: "editor@example.invalid", password: editorSecret });
const { cookie: publisher } = await post("/api/cms/auth", 200, null,
  { email: "publisher@example.invalid", password: publisherSecret });
assert.match(editor, /^website_cms_session=/);

const { payload: start } = await check("/api/cms", 200, { cookie: editor });
let version = start.state.version;
const baseline = await post("/api/cms", 200, editor, { action: "save", version, content: {} });
version = baseline.payload.version;
const baselineId = baseline.payload.revisionId;
await post("/api/cms", 403, editor, { action: "publish", version, revisionId: baselineId });
await post("/api/cms", 200, publisher, { action: "publish", version, revisionId: baselineId });
version++;

const changed = {
  sections: { studio: { title: "筹备记录" } },
  home: { title: "CMS 验收草稿", heroVideo:"https://example.invalid/roast.mp4", heroImage: "assets/v4/concept/hero-green.webp" },
  os: { title: "测试 Coffee OS", demoDescription: "同批次的演示说明", trialEnabled: true },
  beans: { sidamo: { name: "QA 西达摩", notes: ["柠檬柑橘"], beans: "assets/sidamo-beans.webp" } },
  nav: { "coffee.html": "测试豆单" },
  contact: { email: "test@example.invalid", wechatUrl: "" },
};
await post("/api/cms", 400, editor, { action: "save", version, content: {
  home: { heroImage: "javascript:void(0)" },
} });
await post("/api/cms",400,editor,{action:"save",version,content:{home:{heroVideo:"https://user@example.invalid/movie.mp4"}}});
const competing = await Promise.all([changed, changed].map(content => fetch(new URL("/api/cms", base), {
  method: "POST", headers: { ...mutation, cookie: editor },
  body: JSON.stringify({ action: "save", version, content }),
})));
assert.deepEqual(competing.map(response => response.status).sort(), [200, 409]);
checks += competing.length;
const draft = await competing.find(response => response.ok).json();
const draftId = draft.revisionId;
version = draft.version;

const { payload: backstage } = await check("/api/cms/preview", 200, { cookie: editor });
assert.deepEqual(backstage.content, changed);
assert.deepEqual((await check("/api/cms/published", 200)).payload.content, {});
await post("/api/cms", 409, publisher, { action: "publish", version: version - 1, revisionId: draftId });
await post("/api/cms", 400, publisher, { action: "rollback", version, revisionId: draftId });
await post("/api/cms", 200, publisher, { action: "publish", version, revisionId: draftId });
version++;
assert.deepEqual((await check("/api/cms/published", 200)).payload, { content: changed });

await post("/api/cms", 403, editor, { action: "rollback", version, revisionId: baselineId });
await post("/api/cms", 200, publisher, { action: "rollback", version, revisionId: baselineId });
assert.deepEqual((await check("/api/cms/published", 200)).payload, { content: {} });
assert.deepEqual((await check("/api/cms/preview", 200, { cookie: publisher })).payload.content, changed);
const { payload: log } = await check("/api/cms", 200, { cookie: publisher });
assert.deepEqual(log.audit.slice(0, 3).map(event => [event.action, event.actorEmail]), [
  ["rollback", "publisher@example.invalid"], ["publish", "publisher@example.invalid"], ["save", "editor@example.invalid"],
]);
await check("/api/cms/auth", 200, { method: "DELETE", cookie: editor });
await check("/api/cms/preview", 401, { cookie: editor });


const extra = "coffee-isolated";
const product = {name:"隔离验收豆",kind:"单品",spec:"100g",price:2500,packaging:"assets/sidamo-packaging.webp",beans:"assets/sidamo-beans.webp",cupping:"assets/sidamo-cupping.webp"};
let rev = log.state.version;
for (const bean of [{name:"缺图"},{...product,recipe:"private"},{...product,price:-1}]) {
  await post("/api/cms",400,publisher,{action:"save",version:rev,content:{beans:{[extra]:bean}}});
}
async function publishItem(bean,listed){
 const saved=(await post("/api/cms",200,publisher,{action:"save",version:rev,content:{beans:{[extra]:bean}}})).payload;
 const current=await check("/api/cms/published",200);
 assert.notDeepEqual(current.payload.content.beans?.[extra],bean);
 const published=await post("/api/cms",200,publisher,{action:"publish",revisionId:saved.revisionId,version:saved.version});
 rev=published.payload.version;
 assert.deepEqual((await check("/api/cms/published",200)).payload.content.beans[extra],listed?bean:{listed:false});
}
await publishItem(product,true);
await publishItem({...product,beans:"assets/nyeri-beans.webp"},true);
await publishItem({...product,listed:false},false);
await post("/api/cms",200,publisher,{action:"rollback",version:rev,revisionId:baselineId});
assert.deepEqual((await check("/api/cms/published",200)).payload.content,{});
console.log("CMS V2 including isolated catalogue:",checks,"HTTP checks passed");
