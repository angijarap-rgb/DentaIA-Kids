import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';

test('PR Kids registra publicación no aplicable sin credenciales de proveedor',()=>{
 const dir=mkdtempSync(join(tmpdir(),'kids-deployment-'));
 try{
  const summary=join(dir,'summary.md');
  const env={...process.env,GITHUB_REPOSITORY:'angijarap-rgb/DentaIA-Kids',TARGET_EVENT:'pull_request',TARGET_SHA:'sha-sintetico',GITHUB_STEP_SUMMARY:summary};
  delete env.GH_TOKEN;
  const result=spawnSync(process.execPath,['scripts/ci/deployment.mjs','--smoke'],{env,encoding:'utf8',timeout:5000});
  assert.equal(result.status,0,result.stderr);
  assert.match(readFileSync(summary,'utf8'),/no hay proveedor de despliegue configurado/);
  assert.match(result.stdout,/No se consultan ni se acreditan Vercel, Railway o Preview/);
 }finally{
  if(!resolve(dir).startsWith(resolve(tmpdir())+sep))throw new Error('Directorio temporal fuera del destino previsto');
  rmSync(dir,{recursive:true,force:true});
 }
});
