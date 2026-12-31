// Run with npx tsx scripts/check-os-menu.mjs /path/to/trusted/sanxiongdi-coffee.
// In-process contract test: no Supabase connection and no production inventory.
import assert from "node:assert/strict";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import menu from "../v2/app/menu.json" with {type:"json"};
import {project} from "../v2/api/retail.mjs";

assert(process.argv[2],"Supply a trusted OS checkout");
const load=file=>import(pathToFileURL(resolve(process.argv[2],file)).href);
const {MENU_PRODUCTS}=await load("src/domain/mp/menu-catalog.ts");
const {createGateway}=await load("supabase/functions/mp-gateway/index.ts");
const {BRAND_ENTRIES}=await load("apps/miniprogram/src/domain/brand-shelf.ts");
const official=BRAND_ENTRIES.filter(entry=>entry.source==="official-menu");
assert.equal(official.length,7);
assert.equal(MENU_PRODUCTS.length,7);
assert.equal(menu.length,7);
const rows=MENU_PRODUCTS.flatMap(p=>{
  const site=menu.find(item=>item.productId===p.productId);
  const wx=official.find(entry=>entry.id===p.productId);
  assert.deepEqual(wx.officialPrices.map(s=>[s.grams,s.unitLabel,s.priceMinor]),
    p.skus.map(s=>[s.netWeightGrams,s.unitLabel,s.priceMinor]),p.productId);
  assert.deepEqual(site.skus,p.skus,p.productId);
  assert.equal(site.bakeLevel,p.bakeLevel);
  return p.skus.map(s=>({
    product_id:p.productId,product_name:p.name,bake_level:p.bakeLevel,
    sku_id:s.skuId,sku_name:s.name,net_weight_grams:s.netWeightGrams,
    unit_label:s.unitLabel,price_minor:s.priceMinor,in_stock:false,
  }));
});
assert.equal(new Set(rows.map(r=>r.sku_id)).size,19);
const settings={SUPABASE_URL:"https://contract.invalid",SUPABASE_SECRET_KEYS:JSON.stringify({default:"sb_secret_fixture"}),MP_WECHAT_STOREFRONT_ID:"contract"};
const gateway=createGateway(key=>settings[key],async(url,init)=>{
  assert.equal(new URL(url).pathname,"/rest/v1/rpc/mp_read_public_catalog");
  assert.deepEqual(JSON.parse(init.body),{p_storefront_id:"contract"});
  return Response.json(rows);
});
for(const available of [false,true]){
  for(const row of rows)row.in_stock=available;
  for(const p of menu){
    const r=await gateway(new Request("https://contract.invalid/functions/v1/mp-gateway/catalog/products/"+p.productId));
    assert.equal(r.status,200);
    const data=await r.json();
    assert.deepEqual(project(p,data).skuState,Object.fromEntries(p.skus.map(s=>[s.skuId,available?"in_stock":"out_of_stock"])));
    data.value.product.skus[0].priceText="¥0.01";
    assert(!Object.hasOwn(project(p,data).skuState,p.skus[0].skuId));
  }
}
console.log("PASS 7 products, 19 SKUs, both stock states, price drift. In-process gateway with fixture RPC only.");
