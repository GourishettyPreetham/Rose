import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
const base='http://127.0.0.1:18888/api/',headers={'Content-Type':'application/json','X-Rose-Request':'1'};
const results=[];
async function conversation(message){
 const abort=new AbortController();let resolve,reject;const done=new Promise((r,j)=>{resolve=r;reject=j;});
 const stream=await fetch(base+'events',{signal:abort.signal}),started=performance.now();let first=null;
 void(async()=>{let buffer='';try{for await(const bytes of stream.body){buffer+=new TextDecoder().decode(bytes);let i;while((i=buffer.indexOf('\n\n'))>=0){const frame=buffer.slice(0,i);buffer=buffer.slice(i+2);const event=frame.match(/^event: (.+)$/m)?.[1],raw=frame.match(/^data: (.+)$/m)?.[1];if(!raw)continue;const d=JSON.parse(raw);if(event==='text'&&d.text&&first===null)first=performance.now()-started;if(event==='done'){if(d.error)reject(Error(d.error));else resolve({ttftMs:first,totalMs:performance.now()-started,characters:d.text?.length||0});}}}}catch(e){if(e.name!=='AbortError')reject(e);}})();
 const req=await fetch(base+'chat',{method:'POST',headers,body:JSON.stringify({message})});if(!req.ok){abort.abort();throw Error('Chat HTTP '+req.status);}
 const timer=setTimeout(()=>reject(Error('Chat benchmark timed out')),90000);try{return await done;}finally{clearTimeout(timer);abort.abort();}
}
for(let i=0;i<3;i++){const row=await conversation('In two short sentences, explain artificial intelligence. Do not use tools.');results.push({stage:'conversation',sample:i+1,condition:i===0?'first observed request; gateway already running':'warm',...row});console.log(results.at(-1));}
for(let i=0;i<3;i++){const start=performance.now();const r=await fetch(base+'speak',{method:'POST',headers,body:JSON.stringify({text:'Artificial intelligence helps computers recognize patterns and solve problems. Rose is ready for your next command.'})});if(!r.ok)throw Error('TTS HTTP '+r.status);let first=null,bytes=0;for await(const b of r.body){if(first===null)first=performance.now()-start;bytes+=b.length;}results.push({stage:'tts',sample:i+1,firstByteMs:first,fullDownloadMs:performance.now()-start,bytes});console.log(results.at(-1));}
const stats=key=>{const rows=results.filter(x=>Number.isFinite(x[key])).map(x=>x[key]).sort((a,b)=>a-b);return{n:rows.length,median:rows[Math.floor(rows.length/2)],p95:rows[Math.ceil(rows.length*.95)-1]};};
const report={at:new Date().toISOString(),kind:process.argv.includes('--after')?'after':'baseline',notes:'Small observational sample, not a stable production p95. Gateway already warm; true gateway cold start not measured. Browser waits for full text and audio download.',samples:results,stats:Object.fromEntries(['ttftMs','totalMs','firstByteMs','fullDownloadMs'].map(k=>[k,stats(k)]))};fs.writeFileSync(process.argv.includes('--after')?'work/performance-after.json':'work/performance-baseline.json',JSON.stringify(report,null,2));console.log(report.stats);
