import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const candidate=process.env.BLOOD_CLI, reference=process.env.REFERENCE_CLI;
assert.ok(candidate && reference, 'native candidate and reference required');
const fixture = {schemaVersion:1,version:'vision-000001',name:'Arc Loop on Blood',phase:'explore',idealState:{l1:'Native agent workflow',l2:'Preserve product guarantees',l3:'Develop intent with agents'},jobs:'Rewrite Arc Loop on Blood',problem:'New technology must preserve the product',vision:'A working Blood harness',outOfScope:'Production deployment',language:'English',principles:'Observe real outcomes',constraints:'Synthetic project only',criteria:[{id:'ISC-1',criterion:'A developer can record a Vision',probe:{type:'test',check:'Read it',threshold:'Current and historical match',tool:'native CLI'}}],fog:['Which implementation is suitable?'],milestone:{name:'First capability',criteria:['ISC-1'],context:'Initial incomplete understanding'},testStrategyContext:'Reference and candidate on equal input',decisions:['Start with product intent'],verificationContext:'Only actual evidence',references:'Arc Loop 0.41.1'};
const nextCriterion = { id:'ISC-2',criterion:'The owner can revise the target',probe:{type:'test',check:'Version history',threshold:'Original remains',tool:'native CLI'}};
const replacement = {...nextCriterion,id:'ISC-3',criterion:'The owner can replace an outdated criterion'};
function invoke(cli, dir, args, success=true) {
  const cmd=cli===reference?process.execPath:cli;
  const full=cli===reference?[cli,...args,'--format','json']:args;
  const r=spawnSync(cmd,full,{cwd:dir,encoding:'utf8'});
  console.log(JSON.stringify({instrument:cli===reference?'reference':'blood',args:args.slice(0,2),status:r.status,diagnostic:r.stderr.slice(0,250)}));
  if(!success){assert.notEqual(r.status,0);return}
  assert.equal(r.status,0,r.stderr);
  return JSON.parse(r.stdout);
}
function exercise(cli, dir) {
  const show=(version)=>invoke(cli,dir,['vision','show',...(version?[version]:[])]);
  const change=(base,operation,reason,success=true)=>invoke(cli,dir,['vision','change','--payload',JSON.stringify({base:{version:base.vision.version,sha256:base.sha256},reason,operation})],success);
  const a=invoke(cli,dir,['vision','record','--payload',JSON.stringify(fixture)]);
  assert.equal(a.progress.reached,0); assert.equal(a.progress.total,1);
  assert.deepEqual(show(),a);
  const rev={kind:'revise',idealState:{...fixture.idealState,l1:'Native Vision and Arc lifecycle'}};
  const b=change(a,rev,'Clarify target'); assert.deepEqual(change(a,rev,'Clarify target'),b);
  change(a,{kind:'revise',idealState:{...fixture.idealState,l1:'Conflicting stale input'}},'Wrong base',false);
  const c=change(b,{kind:'add',criterion:nextCriterion},'New product criterion');
  change(c,{kind:'add',criterion:nextCriterion},'Duplicate id',false);
  const d=change(c,{kind:'replace',id:'ISC-2',criterion:replacement},'Replace outdated condition');
  const e=change(d,{kind:'archive',id:'ISC-3'},'No longer active');
  assert.equal(e.progress.total,1); assert.equal(e.progress.reached,0);
  assert.deepEqual(show('vision-000001'),a);
  assert.deepEqual(show(),e);
  return {a,b,c,d,e};
}
test('actual reference and native Blood Vision lifecycle',()=> {
  const left=exercise(reference,mkdtempSync(join(tmpdir(),'reference-vision-')));
  const right=exercise(candidate,mkdtempSync(join(tmpdir(),'blood-vision-')));
  assert.deepEqual(right,left);
});
