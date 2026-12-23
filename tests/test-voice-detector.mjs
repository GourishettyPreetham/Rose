import fs from 'node:fs';
import vm from 'node:vm';
const messages=[];let Detector;
class AudioWorkletProcessor{constructor(){this.port={postMessage:m=>messages.push(m),onmessage:null};}}
vm.runInNewContext(fs.readFileSync('Rose/desktop/public/voice-worklet.js','utf8'),{AudioWorkletProcessor,sampleRate:48000,registerProcessor:(name,C)=>{if(name==='rose-voice-detector')Detector=C;}});
const detector=new Detector();detector.port.onmessage({data:'listen'});
function feed(seconds,amplitude){for(let frame=0;frame<seconds*48000/128;frame++){const samples=new Float32Array(128);for(let i=0;i<128;i++)samples[i]=Math.sin((frame*128+i)*.04)*amplitude;detector.process([[samples]],[]);}}
feed(1,0);feed(.8,.08);feed(1,0);
const boundaries=messages.filter(m=>m.event==='speech'||m.event==='end');
if(boundaries[0]?.event!=='speech'||boundaries[1]?.event!=='end'||!boundaries[1]?.speech)throw Error('Speech/silence boundary test failed');
console.log('PASS: audio-thread speech detection and silence completion, with no page visibility or animation-frame dependency.');

