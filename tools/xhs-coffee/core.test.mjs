import test from 'node:test';
import assert from 'node:assert/strict';
import {brew,roast,parseCurve,rates,curveSummary,compareCurves,brewRecipe} from './core.mjs';
test('brew ratio and measured extraction',()=>{assert.equal(brew(15,16).water,240);assert.equal(brew(20,15,1.5,260).extraction,19.5);assert.equal(brew(15,16).extraction,null)});
test('brew rejects missing paired readings and invalid values',()=>{for(const args of [[0,16],[15,31],[15,16,1.3],[15,16,null,210],[15,16,1.3,250],[NaN,16]])assert.throws(()=>brew(...args))});
test('roast loss and phase conservation',()=>{const r=roast(700,600,660,510,240);assert.ok(Math.abs(r.loss-100/7)<1e-9);assert.equal(r.development,150);assert.ok(Math.abs(r.drying+r.maillard+r.dtr-100)<1e-9)});
test('unknown phase remains null',()=>{assert.equal(roast(100,85,600,null,null).dtr,null)});
test('reject invalid phase ordering and mass',()=>{for(const args of [[100,101,600],[100,85,600,200,300],[100,85,600,601],[100,85,0]])assert.throws(()=>roast(...args))});
test('CSV supports BOM and ET',()=>{assert.deepEqual(parseCurve('\uFEFFtime_s,bt,et\r\n0,100,180\r\n30,120,200')[1],{t:30,bt:120,et:200})});
test('CSV rejects malformed, nondecimal and duplicate readings',()=>{for(const s of ['time_s,bt\n0,100\n0,110','time_s,bt\n0,\n30,120','time_s,bt\n0,0x64\n30,120','time_s,bt\n0,100\n30,351','time_s,bt\n0,100','time_s,bt,et\n0,100,180\n30,120'])assert.throws(()=>parseCurve(s))});
test('RoR interpolates uneven samples',()=>{const p=rates(parseCurve('time_s,bt\n0,100\n20,120\n40,140'),30);assert.equal(p[0].ror,null);assert.equal(p[1].ror,null);assert.equal(p[2].ror,60)});
test('RoR handles falling temperatures',()=>{assert.equal(rates(parseCurve('time_s,bt\n0,100\n30,90'),30)[1].ror,-20)});
test('summary uses elapsed time and reports largest gap',()=>{const s=curveSummary(parseCurve('time_s,bt\n10,100\n20,110\n50,130'));assert.equal(s.duration,40);assert.equal(s.maxGap,30)});
test('comparison keeps temperatures distinct and unknown RoR null',()=>{const a=parseCurve('time_s,bt\n0,100\n20,120');const b=parseCurve('time_s,bt\n0,100\n30,130');const c=compareCurves(a,b);assert.equal(c.durationDelta,10);assert.equal(c.dropDelta,10);assert.equal(c.left.peakRoR,null);assert.equal(c.right.peakRoR,60)});

test('espresso target yield is distinct from input water',()=>{const r=brewRecipe({mode:'espresso',dose:18,ratio:2,tds:9,beverage:36});assert.equal(r.yieldTarget,36);assert.equal(r.extraction,18);assert.equal(r.water,undefined)});
test('iced recipe conserves total input water',()=>{const r=brewRecipe({mode:'iced',dose:20,ratio:15,icePercent:40});assert.equal(r.water,300);assert.equal(r.ice,120);assert.equal(r.hotWater,180);assert.equal(r.extraction,null)});
test('mode constraints and paired measurements',()=>{for(const a of [{mode:'bad',dose:18,ratio:2},{mode:'espresso',dose:18,ratio:11},{mode:'espresso',dose:18,ratio:2,tds:9},{mode:'iced',dose:20,ratio:15,icePercent:81},{mode:'iced',dose:20,ratio:15,icePercent:null}])assert.throws(()=>brewRecipe(a))});
