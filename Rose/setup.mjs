import fs from 'node:fs';
import path from 'node:path';
import {randomBytes} from 'node:crypto';

const root = import.meta.dirname;
const state = path.join(root,'state');
const workspace = path.join(root,'workspace');
const desktop = path.join(root,'desktop');
const file = path.join(state,'openclaw.json');
fs.mkdirSync(state,{recursive:true});
fs.mkdirSync(path.join(root,'..','work'),{recursive:true});
fs.cpSync(path.join(root,'template'),workspace,{recursive:true,force:false});
const values = {
  '@workspace': workspace, '@desktop': desktop, '@node': process.execPath,
  '@agent': path.join(state,'agents','rose','agent'),
  '@edge': path.join(process.env.LOCALAPPDATA,'Microsoft','Edge','User Data'),
  '@mcp': path.join(desktop,'expansion','mcp.mjs'),
  '@token': randomBytes(32).toString('hex')
};
if (!fs.existsSync(file)) {
  const config = JSON.parse(fs.readFileSync(path.join(root,'config.template.json'),'utf8'),
    (_,v)=>typeof v==='string' && Object.hasOwn(values,v) ? values[v] : v);
  fs.writeFileSync(file,JSON.stringify(config,null,2),{flag:'wx',mode:0o600});
}
fs.closeSync(fs.openSync(path.join(state,'.env'),'a',0o600));
