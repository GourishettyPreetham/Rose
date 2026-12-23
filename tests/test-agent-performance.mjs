import fs from 'node:fs';
import assert from 'node:assert/strict';
import {conversation} from './benchmark-client.mjs';
const result=await conversation('For a harmless integration test, use exec to calculate 7 times 8 locally, then use session_status once. Do not read or change files, browse, or open applications. Reply only Checks complete if both tools succeeded, or Checks failed otherwise.');
const metrics=await(await fetch('http://127.0.0.1:18888/api/performance')).json();
assert(result.characters>0);const observedTools=metrics.byStage.tool?.samples||0;
fs.writeFileSync('work/performance-agent-path.json',JSON.stringify({...result,observedTools,note:'One full OpenClaw path observation, not a statistically stable latency benchmark.'},null,2));console.log({fullAgentCompleted:true,...result,observedTools});

