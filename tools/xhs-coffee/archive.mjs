import {roast,parseCurve} from './core.mjs';
const keys=['bean','green','roasted','total','crack','yellow'];
function seconds(s){if(s==='')return null;const m=/^(\d{1,3}):([0-5]\d)$/.exec(s);if(!m)throw Error('档案时间格式错误');return Number(m[1])*60+Number(m[2])}
export function validateBatch(b){
if(!b||typeof b.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(b.id)||typeof b.created!=='string'||!Number.isFinite(Date.parse(b.created))||!b.fields||typeof b.csv!=='string')throw Error('档案结构无效');
const fields={};for(const k of keys){const v=b.fields[k];if(typeof v!=='string'||v.length>60)throw Error('档案字段无效');fields[k]=v.trim()}
if(!fields.bean)throw Error('保存前请输入豆款名称');
roast(Number(fields.green),Number(fields.roasted),seconds(fields.total),seconds(fields.crack),seconds(fields.yellow));
if(b.csv.trim())parseCurve(b.csv);
return {id:b.id,created:new Date(b.created).toISOString(),fields,csv:b.csv.trim()};
}
export function mergeBatches(existing,incoming){
if(!Array.isArray(existing)||!Array.isArray(incoming)||existing.length>20||incoming.length>20)throw Error('每次最多20锅档案');
const m=new Map();for(const raw of [...existing,...incoming]){const b=validateBatch(raw);if(!m.has(b.id))m.set(b.id,b)}
const result=[...m.values()].sort((a,b)=>b.created.localeCompare(a.created));
if(result.length>20)throw Error('最多保存20锅，请导出并删除旧档案后重试');
if(new TextEncoder().encode(JSON.stringify(result)).length>1048576)throw Error('档案合计超过1MB，请导出并删除旧档案');
return result;
}
