import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reuseOrGenerate} from '../extension/reuse.js';
const snapshot={passage:'A lantern drifts across the quiet lake.',style:'ink',context:'Dusk',characters:'Mara wears green',mode:'economy'};
test('a matching saved scene bypasses generation, even after title or page changes',async()=>{
 let calls=0;const result=await reuseOrGenerate({...snapshot,title:'Another title',page:7},async()=>[{...snapshot,title:'Original',page:1,image:'saved',created:1}],async()=>{calls++;throw Error('Must not generate');});
 assert.deepEqual(result,{image:'saved',reused:true});assert.equal(calls,0);
});
test('a change in passage, style, context, characters or mode requires a new image',async()=>{
 for(const [key,value] of Object.entries({passage:'A different passage on the quiet lake.',style:'klimt',context:'Morning',characters:'Mara wears blue',mode:'standard'})){
 let calls=0;const result=await reuseOrGenerate({...snapshot,[key]:value},async()=>[{...snapshot,image:'saved'}],async()=>{calls++;return {image:'new'};});assert.equal(calls,1,key);assert.equal(result.reused,false);assert.equal(result.image,'new');
 }
});
test('existing scenes without a mode remain reusable as Standard, never Economy',async()=>{
 const {mode,...old}=snapshot;const scenes=[{...old,image:'legacy'}];const result=await reuseOrGenerate({...snapshot,mode:'standard'},async()=>scenes,async()=>{throw Error('Must not generate');});assert.equal(result.image,'legacy');
 const economy=await reuseOrGenerate(snapshot,async()=>scenes,async()=>({image:'new'}));assert.equal(economy.reused,false);
});
test('storage failure stops before any paid request; deleted scenes can be generated again',async()=>{
 let calls=0;const generate=async()=>{calls++;return {image:'new'};};await assert.rejects(reuseOrGenerate(snapshot,async()=>{throw Error('Unavailable');},generate),/avoid paying for a duplicate/);assert.equal(calls,0);
 assert.equal((await reuseOrGenerate(snapshot,async()=>[],generate)).reused,false);assert.equal(calls,1);
});
