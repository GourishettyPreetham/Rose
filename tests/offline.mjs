import {execFileSync} from 'node:child_process';
for(const name of ['noise-guard','voice-detector','client-noise-flow','performance','expansion-agent-policy','expansion-foundation','expansion-modules','expansion-revocation','expansion-documents']){
  console.log(name);
  execFileSync(process.execPath,['tests/test-'+name+'.mjs'],{stdio:'inherit'});
}

