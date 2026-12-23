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

export {conversation};
