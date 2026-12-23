import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';import{spawn}from'node:child_process';
const root=path.dirname(fileURLToPath(import.meta.url)),state=path.join(root,'state'),app=path.join(root,'desktop');
const env={...process.env,OPENCLAW_STATE_DIR:state,OPENCLAW_CONFIG_PATH:path.join(state,'openclaw.json')};
async function ready(url){try{return(await fetch(url,{signal:AbortSignal.timeout(1000)})).ok;}catch{return false;}}
function start(file,args,log){const stdout=fs.openSync(path.join(state,log+'-stdout.log'),'a'),stderr=fs.openSync(path.join(state,log+'-stderr.log'),'a');const child=spawn(process.execPath,[file,...args],{cwd:app,env,detached:true,windowsHide:true,stdio:['ignore',stdout,stderr]});child.unref();fs.closeSync(stdout);fs.closeSync(stderr);}
if(!await ready('http://127.0.0.1:18789/healthz'))start(path.resolve(import.meta.dirname,'../.runtime/node_modules/openclaw/openclaw.mjs'),['gateway','run'],'gateway');
if(!await ready('http://127.0.0.1:18888/api/status'))start(path.join(app,'server.mjs'),[],'desktop');
let ok=false;for(let i=0;i<225;i++){if(await ready('http://127.0.0.1:18888/api/status')&&await ready('http://127.0.0.1:18789/healthz')){ok=true;break;}await new Promise(r=>setTimeout(r,400));}if(!ok)throw Error('Rose did not become ready. See its local state logs.');if(process.argv.includes("--no-browser"))process.exit(0);const edge=spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',['--new-tab','http://127.0.0.1:18888/'],{detached:true,windowsHide:true,stdio:'ignore'});edge.unref();
