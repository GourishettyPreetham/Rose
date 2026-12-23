import {execFileSync} from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
const state=path.resolve('Rose/state');
const env={...process.env,OPENCLAW_STATE_DIR:state,OPENCLAW_CONFIG_PATH:path.join(state,'openclaw.json')};
const cli=path.resolve(import.meta.dirname,'../.runtime/node_modules/openclaw/openclaw.mjs');
const out=execFileSync(process.execPath,[cli,'agent','--agent','rose','--session-id',randomUUID(),'--message','Run a read-only capability check. Use the computer tool to list windows once, without clicking, typing, recording, or changing anything. Use exec to run the read-only command hostname. Then report only whether desktop observation and local command execution worked; do not include window titles or the hostname in your reply. Do not send messages or use other tools.','--timeout','90','--json'],{env,encoding:'utf8',timeout:105000,maxBuffer:5_000_000});
fs.writeFileSync(path.resolve('work/pc-control-result.json'),out);
const r=JSON.parse(out);
console.log(JSON.stringify({status:r.status,payloads:r.result?.payloads,tools:r.result?.meta?.systemPromptReport?.tools?.entries?.map(t=>t.name),summary:r.summary,error:r.error}));

