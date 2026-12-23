// Exercise the actual client callback flow with DOM/audio/network fakes. No PC actions.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {usableSpeech,interruptionIntent,likelyPlaybackEcho} from '../Rose/desktop/public/speech-guard.js';
import {localCommand} from '../Rose/desktop/public/command-router.js';
import {dashboardCommand,validDashboardAction} from '../Rose/desktop/public/dashboard-commands.js';
import {PhraseBuffer} from '../Rose/desktop/public/streaming-speech.js';
function node(){return{value:'',children:[],style:{setProperty(){},getPropertyValue(){return'0';}},classList:{add(){},remove(){},toggle(){},contains(){return false;}},append(...v){this.children.push(...v);},replaceChildren(){},setAttribute(){},addEventListener(){},focus(){},querySelector(){return null;},querySelectorAll(){return[];},getContext(){return{};},showModal(){},close(){}};}
async function scenario(transcript){const nodes=new Map(),requests=[];const document={body:{...node(),dataset:{}},head:node(),querySelector:s=>{if(!nodes.has(s))nodes.set(s,node());return nodes.get(s);},createElement:node,createTextNode:t=>({textContent:t}),addEventListener(){}};
 class Speech{constructor(){this.active=true;this.stops=0;}start(){this.active=true;}enqueue(){}finish(){}stop(){this.stops++;this.active=false;}duck(){}}
 class Recorder{static isTypeSupported(){return true;}constructor(){this.state='inactive';}start(){this.state='recording';}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['audio'])});queueMicrotask(()=>this.onstop?.());}}
 const monitor={record(){},flush(){},start(){},end(){},discard(){},toggle(){}};
 const context=vm.createContext({console,document,window:{addEventListener(){},dispatchEvent(){}},localStorage:{getItem(){return null;},setItem(){}},location:{search:''},URLSearchParams,AbortController,Blob,MediaRecorder:Recorder,RealtimeRecognition:class{},StreamingSpeech:Speech,PhraseBuffer,usableSpeech,interruptionIntent,likelyPlaybackEcho,localCommand,dashboardCommand,validDashboardAction,createMonitor:()=>monitor,EventSource:class{addEventListener(){}},CustomEvent:class{},performance,queueMicrotask,setTimeout,clearTimeout,setInterval:()=>0,requestAnimationFrame:()=>0,matchMedia:()=>({matches:false}),fetch:async(url,options)=>{requests.push(url);if(url==='/api/transcribe')return new Response(JSON.stringify({text:transcript}));if(url==='/api/status')return new Response(JSON.stringify({model:'google/test',ready:true}));if(url==='/api/local')return new Response(JSON.stringify({text:'It is noon.'}));return new Response('{}');}});
 vm.runInContext(fs.readFileSync('Rose/desktop/public/app.js','utf8').replace(/^import .*;\r?\n/gm,''),context);
 await vm.runInContext(`(async()=>{voice=true;busy=true;mode='speaking';micStream={active:true,getTracks:()=>[],getAudioTracks:()=>[{addEventListener(){}}]};micContext={resume:async()=>{}};detector={port:{postMessage(){},onmessage:null}};await listen();detector.port.onmessage({data:{event:'speech',detectionMs:165}});})()`,context);
 assert(!requests.includes('/api/stop'),'Raw audio activity must never cancel a run');
 vm.runInContext("detector.port.onmessage({data:{event:'end',speech:true,silenceMs:850}})",context);
 await new Promise(r=>setTimeout(r,30));return{requests,stops:vm.runInContext('speech.stops',context),busy:vm.runInContext('busy',context)};
}
for(const text of ['', '[background noise]', 'thank you for watching']){const result=await scenario(text);assert(!result.requests.includes('/api/stop'),text);assert.equal(result.stops,0,text);assert.equal(result.busy,true,text);}
const confirmed=await scenario('Rose, what time is it?');assert.equal(confirmed.requests.filter(x=>x==='/api/stop').length,1);assert(confirmed.requests.includes('/api/local'));console.log('PASS: actual client microphone→transcription callbacks keep playback and generation intact for noise; one confirmed addressed interruption cancels once and executes its local command.');

