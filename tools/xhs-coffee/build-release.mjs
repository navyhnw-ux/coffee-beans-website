import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root=dirname(fileURLToPath(import.meta.url));
const read=name=>readFile(join(root,name),'utf8');
const html=await read('index.html'), app=await read('app.mjs'), css=await read('style.css');
function replace(s,from,to){
 if(!s.includes(from))throw Error('Release adapter anchor missing: '+from.slice(0,100));
 return s.replace(from,()=>to);
}
const entry='<script type="module" src="./app.mjs"></script>';
async function bundle(contents){
 const result=await build({stdin:{contents,resolveDir:root,sourcefile:'release-entry.mjs',loader:'js'},bundle:true,write:false,format:'iife',target:['es2017','chrome61'],legalComments:'none',charset:'utf8',minify:false});
 return result.outputFiles[0].text;
}
await mkdir(join(root,'release-web'),{recursive:true});
await mkdir(join(root,'release-xhs'),{recursive:true});
const webJS=await bundle("import './app.mjs';");
const icon=await read('icon.svg');
const single=replace(replace(replace(html,'<link rel="stylesheet" href="./style.css">','<style>'+css+'</style>'),'<link rel="icon" type="image/svg+xml" href="./icon.svg">','<link rel="icon" href="data:image/svg+xml,'+encodeURIComponent(icon)+'">'),entry,'<script>'+webJS.replace(/<\/script/gi,'<\\/script')+'</script>');
await writeFile(join(root,'release-web','coffee-tool-standalone.html'),single);
// This adapter deliberately fails if the source structure changes. The ordinary web app is not mutated.
let host=app;
const imports=host.split('\n').slice(0,2).join('\n');
host=host.slice(imports.length);
host=replace(host,"try{const v=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(v))notes=v.filter(x=>x&&typeof x.bean==='string'&&Array.isArray(x.tags)&&typeof x.notes==='string').slice(0,50)}catch{}\nfunction save(){try{localStorage.setItem(key,JSON.stringify(notes));return true}catch{return false}}",
"let noteReady=false,noteBusy=false;try{const v=await hostBridge.read(key);if(v!==null&&!Array.isArray(v))throw Error('笔记格式异常');if(v!==null){if(!v.every(x=>x&&typeof x.bean==='string'&&Array.isArray(x.tags)&&x.tags.every(t=>typeof t==='string')&&typeof x.notes==='string'))throw Error('笔记格式异常');notes=v.slice(0,50)}noteReady=true}catch(e){text('tasteError','原笔记无法读取，暂不可修改；请重开工具核对。')}\nasync function saveNotes(next){if(!noteReady||noteBusy){text('tasteError','档案尚未就绪或正在保存');return false}noteBusy=true;try{await hostBridge.write(key,next);notes=next;renderNotes();return true}catch(e){noteReady=false;text('tasteError','未确认保存成功；输入仍保留，请重开工具核对。');return false}finally{noteBusy=false}}");
host=replace(host,"b.onclick=()=>{if(!confirm('删除这条本机笔记？'))return;notes.splice(i,1);save();renderNotes()}","b.onclick=async()=>{if(!confirm('删除这条本机笔记？'))return;if(await saveNotes(notes.filter((_,j)=>j!==i)))text('tasteError','已删除笔记')}");
host=replace(host,"$('tasteForm').onsubmit=e=>","$('tasteForm').onsubmit=async e=>");
host=replace(host,"notes.unshift(v);notes=notes.slice(0,50);text('tasteError',save()?'已保存在本机':'本机存储不可用，本次仅保留在当前页面');renderNotes()","if(await saveNotes([v,...notes].slice(0,50)))text('tasteError','已保存在本机')");
host=replace(host,"$('clearNotes').onclick=()=>{if(confirm('清除所有本机风味笔记？')){notes=[];save();renderNotes();text('tasteError','已清空')}}","$('clearNotes').onclick=async()=>{if(confirm('清除所有本机风味笔记？')&&await saveNotes([]))text('tasteError','已清空')}");
host=replace(host,"try{const v=JSON.parse(localStorage.getItem(batchKey)||'[]');batches=mergeBatches([],v)}catch{text('batchStatus','原档案无法读取，保存前请核实本机数据。')}\nfunction persistBatches(next){try{localStorage.setItem(batchKey,JSON.stringify(next));batches=next;renderBatches();return true}catch{text('batchStatus','本机存储空间不足或不可用，原档案未更改。');return false}}",
"let batchReady=false,batchBusy=false;try{const v=await hostBridge.read(batchKey);batches=mergeBatches([],v===null?[]:v);batchReady=true}catch(e){text('batchStatus','原档案无法读取，暂不可修改；请重开工具核对。')}\nasync function persistBatches(next){if(!batchReady||batchBusy){text('batchStatus','档案尚未就绪或正在保存');return false}batchBusy=true;try{await hostBridge.write(batchKey,next);batches=next;renderBatches();return true}catch(e){batchReady=false;text('batchStatus','未确认保存成功；输入仍保留，请重开工具核对。');return false}finally{batchBusy=false}}");
host=replace(host,"$('saveBatch').onclick=()=>","$('saveBatch').onclick=async()=>");
host=replace(host,"if(persistBatches(mergeBatches(batches,[b])))","if(await persistBatches(mergeBatches(batches,[b])))");
host=replace(host,"['删除',()=>{if(confirm('删除此烘焙档案？'))persistBatches(batches.filter(x=>x.id!==b.id));}]","['删除',async()=>{if(confirm('删除此烘焙档案？')&&await persistBatches(batches.filter(x=>x.id!==b.id)))text('batchStatus','已删除档案');}]");
function line(s,prefix,to){
 const matches=s.split('\n').filter(l=>l.startsWith(prefix));
 if(matches.length!==1)throw Error('Release adapter expected one line: '+prefix);
 return replace(s,matches[0],to);
}
// CSV / JSON system picker is restricted to photos/videos in host. Retain paste-based analysis.
const csvFile=host.match(/\$\('csvFile'\)\.onchange=async e=>[^\n]*/);
if(!csvFile)throw Error('CSV handler anchor missing');
host=replace(host,csvFile[0],'');
host=line(host,"$('compareFile').onchange=",'');
host=replace(host,"['csv','csvFile','sampleCurve','importCurve','window']","['csv','sampleCurve','importCurve','window']");
host=replace(host,"id==='csvFile'||id==='window'","id==='window'");
host=line(host,"$('exportBatches').onclick=","$('exportBatches').onclick=()=>{if(!batchReady||batchBusy){text('batchStatus','档案尚未就绪');return}$('backupText').value=JSON.stringify({version:1,batches},null,2);$('batchHistory').open=true;$('backupPanel').open=true;$('backupText').focus();text('batchStatus','备份文本已生成，可手动选择文字保留。宿主不支持文件下载。')};");
host=line(host,"$('restoreBatches').onchange=","$('restoreText').onclick=async()=>{try{const raw=$('backupText').value;if(raw.length>2097152)throw Error('备份文本过大');const v=JSON.parse(raw);if(v.version!==1)throw Error('不支持的备份版本');const next=mergeBatches(batches,v.batches);if(confirm('合并备份档案？同ID保留本机版本。')&&await persistBatches(next))text('batchStatus','已合并备份')}catch(e){text('batchStatus',e.message)}};");
host=line(host,"$('savePoster').onclick=","$('savePoster').onclick=async()=>{if($('posterPreview').hidden)return;const b=$('savePoster');if(b.disabled||typeof window.confirm!=='function'||!window.confirm('允许将这张咖啡海报保存到系统相册？'))return;b.disabled=true;try{await hostBridge.saveImage($('posterPreview').src);text('shareStatus','已保存到相册')}catch(e){text('shareStatus','未确认保存：'+e.message)}finally{b.disabled=false}};");
host=line(host,"$('sharePoster').onclick=","$('sharePoster').onclick=async()=>{if($('posterPreview').hidden)return;const b=$('sharePoster');if(b.disabled)return;b.disabled=true;try{await hostBridge.postImage($('posterPreview').src);text('shareStatus','发布流程已结束，最终状态以小红书审核为准。')}catch(e){text('shareStatus','未确认发布：'+e.message)}finally{b.disabled=false}};");
host=replace(host,'分享图已生成，可点击保存、系统分享或长按图片。','分享图已生成，可保存相册或进入笔记发布页。');
host=replace(host,'个人记录 · 非品质评分 · tbcoffeeos.com','个人记录 · 非品质评分');
host=replace(host,'globalThis.crypto?.randomUUID?.()','window.crypto&&typeof window.crypto.randomUUID==="function"?window.crypto.randomUUID():null');
host=replace(host,'id:window.crypto&&typeof window.crypto.randomUUID==="function"?window.crypto.randomUUID():null||Date.now()','id:(window.crypto&&typeof window.crypto.randomUUID==="function"?window.crypto.randomUUID():null)||Date.now()');
// Chrome 61 runtime APIs used by the shared code; feature-detected local shims.
const compat="if(!Object.fromEntries)Object.fromEntries=function(entries){const out={};for(const pair of entries)out[pair[0]]=pair[1];return out};\nif(!Array.prototype.flatMap)Array.prototype.flatMap=function(fn){return this.reduce((a,v,i)=>a.concat(fn(v,i,this)),[])};\nif(!Array.prototype.at)Array.prototype.at=function(i){return this[i<0?this.length+i:i]};\nif(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(const n of arguments)this.appendChild(n)};\n";
const hostJS=await bundle(imports+"\nimport {createHost} from './xhs-host.mjs';\n"+compat+"\nconst hostBridge=createHost(window.xhs);\n(async function start(){\n"+host+"\n})().catch(function(){document.getElementById('batchStatus').textContent='初始化失败，请重开工具';});");
for(const banned of ['localStorage','navigator.share','createObjectURL','a.download','globalThis','<script>']){
 if(hostJS.includes(banned))throw Error('Host JS includes unsupported feature: '+banned);
}
let h=replace(html,entry,'<script src="./app.js"></script>');
h=replace(h,'<label class="file">选择 CSV<input id="csvFile" type="file" accept=".csv,text/csv"></label>','');
h=replace(h,'<label class="file">导入第二锅文件<input id="compareFile" type="file" accept=".csv,text/csv"></label>','');
h=replace(h,'<label>恢复档案 JSON<input id="restoreBatches" type="file" accept=".json,application/json"></label>','<details id="backupPanel"><summary>文本备份 / 恢复</summary><label>备份 JSON<textarea id="backupText" rows="5"></textarea></label><button id="restoreText">合并文本备份</button></details>');
h=replace(h,'导出档案</button>','生成备份文本</button>');
h=replace(h,'请定期导出备份。','请定期保留文本备份。');
h=replace(h,'保存 PNG</button>','保存到相册</button>');
h=replace(h,'系统分享</button>','发布小红书笔记</button>');
h=replace(h,'<a href="https://tbcoffeeos.com/" target="_blank" rel="noopener noreferrer">三兄弟咖啡烘焙工作室</a>','<span>三兄弟咖啡烘焙工作室</span>');
h=replace(h,'<span class="edition">05</span>','<span class="edition">06</span>');
h=replace(h,'或粘贴 CSV','粘贴 CSV');
h=replace(h,'独立工具候选 · 非平台正式发布','离线小工具 · 适配候选');
if(/type="file"|type="module"|target="_blank"|<script>/.test(h))throw Error('Host HTML compatibility check failed');
const fallbackCSS=css.replaceAll('gap:','-xhs-gap:')+"\nnav{grid-column-gap:4px}.fields{grid-column-gap:10px}.metrics{grid-gap:12px}.flavor-families{grid-gap:7px}.actions>button+button{margin-left:8px}.chips>button{margin:0 8px 8px 0}label>input,label>select,label>textarea{margin-top:7px}main{padding:24px 16px 28px;padding-bottom:calc(28px + env(safe-area-inset-bottom))}.note,.metrics strong{word-wrap:break-word;overflow-wrap:break-word}fieldset{min-width:0}\n";
await writeFile(join(root,'release-xhs','index.html'),h);
await writeFile(join(root,'release-xhs','app.js'),hostJS);
await writeFile(join(root,'release-xhs','style.css'),fallbackCSS);
await copyFile(join(root,'icon.svg'),join(root,'release-xhs','icon.svg'));
console.log('Built independent HTML and Xiaohongshu offline candidate. Official upload skill + host testing required.');
