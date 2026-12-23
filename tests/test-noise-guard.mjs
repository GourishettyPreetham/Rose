import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {usableSpeech,interruptionIntent,likelyPlaybackEcho} from '../Rose/desktop/public/speech-guard.js';
for(const noise of ['', ' ', '[background noise]','(music)','[silence]','...','um','hmm','♪♫']){assert.equal(usableSpeech(noise),false);assert.equal(interruptionIntent(noise),null);}
for(const background of ['thank you for watching','the television is on','someone in the room is talking','open the door please'])assert.equal(interruptionIntent(background),null,background);
for(const command of ['Stop','Rose, stop talking.','Rose, pause please','hold on'])assert(interruptionIntent(command),command);
assert.equal(interruptionIntent('Rose, open the world dashboard.').type,'command');assert.equal(interruptionIntent('Rose'),null);assert.equal(interruptionIntent('explain that again',false).type,'command');
assert(likelyPlaybackEcho('This voice test plays audio','Rose is ready. This voice test plays audio while arriving.'));assert(!likelyPlaybackEcho('Rose stop','Rose stop'));assert(!likelyPlaybackEcho('Rose explain the news','The globe shows public news.'));
const processors={},events=[];class AudioWorkletProcessor{constructor(){this.port={onmessage:null,postMessage:value=>events.push(value)};}}
vm.runInNewContext(fs.readFileSync('Rose/desktop/public/voice-worklet.js','utf8'),{AudioWorkletProcessor,sampleRate:48000,registerProcessor:(name,C)=>processors[name]=C});
function detector(){const d=new processors['rose-voice-detector']();d.port.onmessage({data:'listen'});return d;}
function feed(d,seconds,amplitude){for(let frame=0;frame<seconds*48000/128;frame++){const samples=new Float32Array(128);for(let i=0;i<128;i++)samples[i]=Math.sin((frame*128+i)*.04)*amplitude;d.process([[samples]],[]);}}
let d=detector();feed(d,1,.003);feed(d,.06,.3);feed(d,1,.003);assert(!events.some(e=>e.event==='speech'),'A short loud transient must not be treated as speech');
events.length=0;d=detector();for(let i=0;i<8;i++){feed(d,.025,.15);feed(d,.16,.002);}assert(!events.some(e=>e.event==='speech'),'Separated keyboard-like clicks must not accumulate into speech');
events.length=0;d=detector();feed(d,.7,.002);feed(d,.7,.08);feed(d,1,.002);assert(events.some(e=>e.event==='speech'));assert(events.some(e=>e.event==='end'&&e.speech));
console.log('PASS: empty/non-speech transcripts ignored; background conversation cannot interrupt protected replies; addressed commands and explicit stop still work; loud transients and repeated clicks rejected; real speech retained.');

