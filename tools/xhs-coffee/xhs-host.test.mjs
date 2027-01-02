import test from 'node:test';
import assert from 'node:assert/strict';
import {createHost,clientVersion} from './xhs-host.mjs';
const options=v=>({miniToolEnv:{buildVersion:v}});
function make(v=9462004){
 const store=new Map(), calls=[];
 const miniTool={
  async getStorage({key}){calls.push('read');return {errMsg:'getStorage:ok',data:store.get(key)||''}},
  async setStorage({key,data}){calls.push('write');store.set(key,data);return {errMsg:'setStorage:ok'}},
  async saveImageToPhotosAlbum(args){calls.push(args);return {errMsg:'saveImageToPhotosAlbum:ok'}},
  async postNote(args){calls.push(args);return {errMsg:'postNote:ok'}}
 };
 return {xhs:{launchOptions:options(v),miniTool},store,calls,miniTool};
}
test('buildVersion is parsed without build suffix',()=>{assert.equal(clientVersion(options(9462004)),9462);assert.equal(clientVersion(options('9430001')),9430);assert.equal(clientVersion(options('bad')),null);assert.equal(clientVersion(null),null)});
test('native storage handles absent and serialized records',async()=>{const m=make(),h=createHost(m.xhs);assert.equal(await h.read('a'),null);await h.write('a',[{id:'a'}]);assert.deepEqual(await h.read('a'),[{id:'a'}]);assert.equal(m.store.get('a'),'[{"id":"a"}]')});
test('invalid version, low version and missing SDK fail closed',async()=>{for(const x of [undefined,make('bad').xhs,make(9459001).xhs,{launchOptions:options(9460001)}])await assert.rejects(createHost(x).write('a',[]))});
test('failed read and uncertain write never report success',async()=>{const m=make(),h=createHost(m.xhs);m.miniTool.getStorage=async()=>({errMsg:'getStorage:fail',data:''});await assert.rejects(h.read('a'));m.miniTool.setStorage=async()=>({errMsg:'setStorage:fail'});await assert.rejects(h.write('a',[]));m.miniTool.getStorage=async()=>({errMsg:'getStorage:ok',data:'broken json'});await assert.rejects(h.read('a'))});
test('async launch options are used when sync version is absent',async()=>{const m=make();delete m.xhs.launchOptions;m.miniTool.getLaunchOptions=async()=>options(9462001);await createHost(m.xhs).write('a',[1]);assert.equal(m.store.get('a'),'[1]')});
test('album and note use native media payloads',async()=>{const m=make(),h=createHost(m.xhs),data='data:image/png;base64,AA==';await h.saveImage(data);await h.postImage(data);assert.deepEqual(m.calls[0],{filePath:data});assert.equal(m.calls[1].mediaInfo.image_resources[0].url,data);await assert.rejects(h.postImage('https://example.com/a.png'));await assert.rejects(createHost(make(9419001).xhs).saveImage(data))});
