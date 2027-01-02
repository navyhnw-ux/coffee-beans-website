import assert from "node:assert/strict";
import test from "node:test";
import retail, { listing } from "../api/retail.mjs";
import menu from "../app/menu.json" with { type: "json" };

const item = menu.find(m => m.productId === "kitano_blend");
const id = item.productId;
const rows = item.skus.map((s,i) => ({
  ...s, priceKind:"official", priceText:"¥"+(s.priceMinor/100).toFixed(2),
  availability: i ? "out_of_stock" : "in_stock"
}));
const product = skus => ({ok:true,value:{product:{productId:id, skus}}});
const catalogue = (items, nextCursor = null) => ({
  ok:true, value:{menuLabel:"售价清单", items, nextCursor}
});
const request = async query => retail({method:"GET",query},{
  setHeader(k,v) {assert.equal(v,"no-store");},
  status(n) {assert.equal(n,200);return { json: x=>x };}
});

test("only a complete listing may remove seasonal products", async t=>{
  const row = {productId:id,priceKind:"official",availability:"out_of_stock"};
  for (const x of [null,{},catalogue([null]),catalogue([row,row]),catalogue([row],"more"),catalogue([{}])])
    assert.deepEqual(listing(x),{catalogStatus:"unavailable"});
  assert.deepEqual(listing(catalogue([])).listed,[]);
  const calls=t.mock.method(globalThis,"fetch",async url=>{
    assert.equal(url,"https://app.tbcoffeeos.com/api/mp/v1/catalog/products?limit=50");
    return Response.json(catalogue([row,{...row,productId:"other"}]));
  });
  assert.deepEqual(await request({view:"listing"}),{catalogStatus:"available",listed:[id]});
  assert.equal(calls.mock.callCount(),1);
});

test("only an explicit product delisting counts as a removal", async t=>{
  let status = 404, error = {code:"NOT_FOUND",message:"商品未上架"};
  t.mock.method(globalThis,"fetch",async()=>Response.json({ok:false,error},{status}));
  const read=()=>request({id,view:"stock"});
  assert.equal((await read()).catalogStatus,"unlisted");
  status=503;
  assert.equal((await read()).catalogStatus,"unavailable");
  status=404;error.message="此云端功能尚不可用";
  assert.equal((await read()).catalogStatus,"unavailable");
});

test("stock-only requests distinguish omitted SKUs, stale prices and sellouts",async t=>{
  let value=product(rows.slice(0,2));
  const calls=t.mock.method(globalThis,"fetch", async url=>{
    assert.equal(url,"https://app.tbcoffeeos.com/api/mp/v1/catalog/products/"+id);
    return Response.json(value);
  });
  const read=()=>request({id,view:"stock"});
  assert.deepEqual((await read()).skuState,{
    [rows[0].skuId]:"in_stock",[rows[1].skuId]:"out_of_stock",[rows[2].skuId]:"unlisted"
  });
  assert.equal(calls.mock.callCount(),1);
  value=product([{...rows[0],priceText:"¥1.00"},...rows.slice(1)]);
  assert.equal((await read()).skuState[rows[0].skuId],undefined);
  for(const skus of [[],[null],[rows[0],rows[0]],[rows[0],{skuId:"other"}]]){
    value=product(skus);
    const result=await read();
    assert.deepEqual(result.skuState,{});
    assert.equal(result.catalogStatus,"unavailable");
  }
});

test("invalid price or changed purchase minimum cannot imply a partial delisting", async t => {
  let value;
  t.mock.method(globalThis,"fetch",async()=>Response.json(value));
  for (const change of [{priceText:"¥0.00"},{minOrderQty:2},{minOrderQty:null}]) {
    value = product([{...rows[0],...change}]);
    const result = await request({id,view:"stock"});
    assert.deepEqual(result.skuState,{});
    assert.equal(result.catalogStatus,"unavailable");
  }
});
