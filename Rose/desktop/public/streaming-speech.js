// Complete, visible phrases only; never speak hidden reasoning or tool payloads.
export class PhraseBuffer {
 constructor(){this.text='';this.offset=0;this.blocked=false;}
 feed(value,final=false){if(this.blocked)return[];if(!value.startsWith(this.text)){this.blocked=true;return[];}this.text=value;const phrases=[];let rest=value.slice(this.offset);
  // Code blocks and raw markup are withheld from live speech. The text remains visible.
  if(/```|<tool|<think|\[\[/.test(rest)){this.blocked=true;return[];}
  while(rest.length){let cut=0;for(const match of rest.matchAll(/[.!?](?:["')\]]?)(?:\s+|$)/g)){const n=match.index+match[0].length;if(n>=35||final){cut=n;break;}}
   if(!cut&&rest.length>260){const n=rest.lastIndexOf(' ',220);if(n>80)cut=n+1;}
   if(!cut&&final)cut=rest.length;if(!cut)break;const phrase=rest.slice(0,cut).trim();this.offset+=cut;rest=value.slice(this.offset);if(phrase)phrases.push(phrase.replace(/\*\*|^#{1,6}\s/gm,''));
  }return phrases;
 }
}

export class StreamingSpeech {
 constructor({onState=()=>{},onMetric=()=>{},onError=()=>{}}={}){this.onState=onState;this.onMetric=onMetric;this.onError=onError;this.generation=0;this.pending=[];this.controllers=new Set();this.playing=false;this.started=false;this.previous='';this.finishRequested=false;this.ducked=false;}
 start(){this.stop();this.started=true;this.finishRequested=false;this.previous='';return this.generation;}
 enqueue(text){if(!this.started||typeof text!=='string'||!text.trim())return;this.pending.push({text:text.slice(0,4000),previous:this.previous.slice(-1000)});this.previous+=(this.previous?' ':'')+text;this.previous=this.previous.slice(-1000);this.prefetch();void this.pump();}
 prefetch(){let live=this.pending.filter(x=>x.promise).length;for(const item of this.pending){if(live>=2)break;if(item.promise)continue;const cancel=new AbortController();this.controllers.add(cancel);item.cancel=cancel;item.started=performance.now();item.promise=fetch('/api/speak',{method:'POST',headers:{'Content-Type':'application/json','X-Rose-Request':'1'},body:JSON.stringify({text:item.text,previousText:item.previous}),signal:cancel.signal}).then(r=>{if(!r.ok)throw Error('Voice unavailable; the text reply is still available.');return r;});item.promise.catch(()=>{});live++;}}
 async pump(){if(this.playing||!this.started)return;this.playing=true;const generation=this.generation;
  try{while(this.pending.length&&generation===this.generation){const item=this.pending[0];this.prefetch();const response=await item.promise;if(generation!==this.generation){await response.body?.cancel();break;}await this.play(response,item,generation);if(generation!==this.generation)break;this.pending.shift();this.controllers.delete(item.cancel);this.prefetch();}}
  catch(e){if(generation===this.generation&&e.name!=='AbortError'){this.onError(e.message);this.stop();}}
  finally{if(generation===this.generation){this.playing=false;if(this.finishRequested&&!this.pending.length){this.started=false;this.onState('idle');}}}
 }
 async play(response,item,generation){
  this.lastSpokenText=item.text;
  const audio=new Audio();this.audio=audio;audio.volume=this.ducked?.22:1;audio.preload='auto';let resolveDone,rejectDone;const done=new Promise((r,j)=>{resolveDone=r;rejectDone=j;});done.catch(()=>{});this.release=resolveDone;
  audio.onended=resolveDone;audio.onerror=()=>rejectDone(Error('Audio playback failed; text remains available.'));let playStarted=false;
  const launch=()=>{if(playStarted||generation!==this.generation)return;playStarted=true;void audio.play().then(()=>{if(generation!==this.generation)return;this.onMetric('audio_playback',performance.now()-item.started);this.onState('speaking');}).catch(rejectDone);};
  if(typeof MediaSource!=='undefined'&&MediaSource.isTypeSupported('audio/mpeg')){
   const media=new MediaSource();const url=URL.createObjectURL(media);this.objectUrl=url;audio.src=url;
   await new Promise((r,j)=>{media.addEventListener('sourceopen',r,{once:true});audio.addEventListener('error',j,{once:true});item.cancel.signal.addEventListener('abort',()=>j(new DOMException('Aborted','AbortError')),{once:true});});
   if(generation!==this.generation)return;const source=media.addSourceBuffer('audio/mpeg');source.mode='sequence';const reader=response.body.getReader();let first=true;
   while(generation===this.generation){const {done:ended,value}=await reader.read();if(ended)break;const firstChunk=first,bufferStart=performance.now();if(first){this.onMetric('audio_first_chunk',performance.now()-item.started);first=false;}await new Promise((r,j)=>{const end=()=>{clean();r();},error=()=>{clean();j(Error('Audio buffer failed'));},abort=()=>{clean();j(new DOMException('Aborted','AbortError'));},clean=()=>{source.removeEventListener('updateend',end);source.removeEventListener('error',error);item.cancel.signal.removeEventListener('abort',abort);};source.addEventListener('updateend',end,{once:true});source.addEventListener('error',error,{once:true});item.cancel.signal.addEventListener('abort',abort,{once:true});source.appendBuffer(value);});if(firstChunk)this.onMetric('audio_buffer',performance.now()-bufferStart);launch();}
   if(generation===this.generation&&media.readyState==='open')media.endOfStream();
  }else{const blob=await response.blob();if(generation!==this.generation)return;this.objectUrl=URL.createObjectURL(blob);audio.src=this.objectUrl;launch();}
  if(generation!==this.generation)return;await done;if(this.objectUrl){URL.revokeObjectURL(this.objectUrl);this.objectUrl=null;}this.audio=null;
 }
 finish(){this.finishRequested=true;if(!this.playing&&!this.pending.length){this.started=false;this.onState('idle');}}
 duck(enabled){this.ducked=!!enabled;if(this.audio)this.audio.volume=this.ducked?.22:1;}
 stop(){const start=performance.now();this.generation++;for(const c of this.controllers)c.abort();this.controllers.clear();this.pending=[];this.started=false;this.playing=false;this.ducked=false;this.audio?.pause();this.audio?.removeAttribute('src');this.audio?.load();this.audio=null;this.release?.();this.release=null;if(this.objectUrl){URL.revokeObjectURL(this.objectUrl);this.objectUrl=null;}this.onMetric('interruption',performance.now()-start);}
 get active(){return this.started&&(this.playing||this.pending.length>0);}
}
