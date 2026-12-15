import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBatch,mergeBatches} from './archive.mjs';
const sample={id:'batch-1',created:'2026-12-15T00:00:00Z',fields:{bean:'耶加雪菲',green:'700',roasted:'600',total:'11:00',crack:'8:30',yellow:'4:00'},csv:'time_s,bt\n0,100\n30,120'};
test('round trip strips unknown fields',()=>{const b=validateBatch({...sample,private:'secret'});assert.equal(b.private,undefined);assert.deepEqual(validateBatch(JSON.parse(JSON.stringify(b))),b)});
test('reject invalid archives',()=>{for(const b of [{...sample,id:'<bad>'},{...sample,csv:'bad'},{...sample,fields:{...sample.fields,bean:''}},{...sample,fields:{...sample.fields,roasted:'900'}},{...sample,created:'no'}])assert.throws(()=>validateBatch(b))});
test('merge preserves existing duplicate IDs',()=>{assert.equal(mergeBatches([sample],[{...sample,fields:{...sample.fields,bean:'different'}}])[0].fields.bean,'耶加雪菲')});
test('capacity rejects rather than silently evicts',()=>{const items=Array.from({length:20},(_,i)=>({...sample,id:'b-'+i}));assert.throws(()=>mergeBatches(items,[sample]));assert.equal(items.length,20)});
