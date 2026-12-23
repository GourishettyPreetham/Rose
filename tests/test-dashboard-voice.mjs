import assert from 'node:assert/strict';
import {dashboardCommand} from '../Rose/desktop/public/dashboard-commands.js';
const base='http://127.0.0.1:18888/api/',h={'Content-Type':'application/json','X-Rose-Request':'1'};
const speech=await fetch(base+'speak',{method:'POST',headers:h,body:JSON.stringify({text:'Rose, show me the global situation.'})});assert(speech.ok,'Speech synthesis failed');
const r=await fetch(base+'transcribe',{method:'POST',headers:{'Content-Type':'audio/mpeg','X-Rose-Request':'1'},body:await speech.arrayBuffer()});assert(r.ok,'Transcription failed');const d=await r.json();assert.equal(dashboardCommand(d.text)?.type,'open');console.log('PASS: ElevenLabs speech audio → transcription → dashboard activation command');

