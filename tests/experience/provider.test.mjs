import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve,dirname,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const reference=process.env.REFERENCE_CLI;
const harness=process.env.BLOOD_HARNESS_PROVIDER;
const experience=process.env.BLOOD_EXPERIENCE_PROVIDER;
const cases=JSON.parse(readFileSync(new URL('./provider-cases.json',import.meta.url),'utf8'));
// Reference is the installed pinned package, not the native candidate's runtime.
async function oracle(pkg){
  const root=resolve(dirname(reference),'../..');
  return import(pathToFileURL(join(root,'node_modules','@arc-loop',pkg,'entry.mjs')).href);
}
for (const [i,c] of cases.entries())test(`native provider: ${c.operation} reference case ${i+1}`,async()=>{
  assert.ok(reference&&harness&&experience,'Both real Blood providers and pinned reference are required');
  const role=c.provider==='experience-provider'?'experience-guide':'harness-improvement';
  const module=await oracle(role);
  const context={...(c.ctx.arc?{readArc:()=>c.ctx.arc}:{}),...(c.ctx.lessons?{readLessons:()=>c.ctx.lessons}:{})};
  const expected=module[c.operation](c.input,context);
  const executable=c.provider==='experience-provider'?experience:harness;
  const r=spawnSync(resolve(executable),[c.operation,JSON.stringify(c.input),JSON.stringify(c.ctx)],{encoding:'utf8'});
  assert.equal(r.status,0,r.stderr+' '+r.stdout);
  assert.deepEqual(JSON.parse(r.stdout),expected);
});
test('native read ports reject absent context, rather than inventing evidence',()=>{
  assert.ok(harness&&experience);
  for(const [bin,op,input] of [[experience,'guide',{moment:'assessment'}],[harness,'repetitionSensor',{arc:'arc-000001',case:{symptom:'missing',subject:'report',evidence:'fixture:one'}}]]){
    const r=spawnSync(resolve(bin),[op,JSON.stringify(input),'{}'],{encoding:'utf8'});
    assert.notEqual(r.status,0);
  }
});
