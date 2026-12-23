import fs from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const base='http://127.0.0.1:18888/api/',headers={'Content-Type':'application/json','X-Rose-Request':'1'};
const post=(name,value)=>fetch(base+name,{method:'POST',headers,body:JSON.stringify(value)});
const rows=[];
for(let i=0;i<10;i++){const started=performance.now(),r=await post('local',{message:'Rose, what time is it?'});assert(r.ok);const d=await r.json();assert.match(d.text,/It is/);rows.push(performance.now()-started);}
for(const message of ['mute and delete files','run powershell','set volume to infinity'])assert.equal((await post('local',{message})).status,400);
assert.equal((await fetch(base+'local',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,403);
const badOrigin=await fetch(base+'local',{method:'POST',headers:{...headers,Origin:'https://untrusted.example'},body:'{"message":"what time is it"}'});assert.equal(badOrigin.status,403);
// Cancel a cold route while model verification/context preparation may still be pending.
const request=post('chat',{message:'Rose, explain artificial intelligence.'});await post('stop',{});const first=await request;assert([200,409].includes(first.status));await post('stop',{});
const s=await(await fetch(base+'status')).json();assert.equal(s.busy,false);
// Aborting audio must not crash the server or leave generation running indefinitely.
const cancel=new AbortController();const audio=await fetch(base+'speak',{method:'POST',headers,body:'{"text":"Rose is ready. This is a cancellation test for streamed audio."}',signal:cancel.signal});assert(audio.ok);cancel.abort();assert((await fetch(base+'status')).ok);
const r=await post('global/brief',{region:'Europe',stream:true});assert(r.ok);const text=await r.text();const frames=text.trim().split('\n').map(l=>JSON.parse(l));assert(frames.some(f=>f.type==='done'&&f.text));assert(frames.some(f=>f.type==='text')||frames[0].type==='done');
const cached=await post('global/brief',{region:'Europe',stream:true});const cacheFrames=(await cached.text()).trim().split('\n').map(l=>JSON.parse(l));assert.equal(cacheFrames[0].type,'done');
rows.sort((a,b)=>a-b);const report={at:new Date().toISOString(),localTimeRoundTrip:{samples:rows.length,medianMs:rows[5],p95Ms:rows[9]},passed:['strict local validation','cross-origin and missing-header rejection','generation cancellation','audio cancellation retains server health','streamed dashboard briefing','public briefing cache']};fs.writeFileSync('work/performance-integration.json',JSON.stringify(report,null,2));console.log(report);

