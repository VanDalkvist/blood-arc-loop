import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const candidate=process.env.BLOOD_CLI,reference=process.env.REFERENCE_CLI;
assert.ok(candidate&&reference,'Set BLOOD_CLI and REFERENCE_CLI to native candidate and exact reference');
function invoke(which,cwd,args,success=true){
  const cmd=which===reference?process.execPath:which;
  const full=which===reference?[which,...args,'--format','json']:args;
  const r=spawnSync(cmd,full,{cwd,encoding:'utf8'});
  if(!success){assert.notEqual(r.status,0,JSON.stringify(args));return}
  assert.equal(r.status,0,r.stderr || r.stdout);
  return JSON.parse(r.stdout);
}
const question='Does the exact subject reach the expected outcome?';
const prediction=(hypothesis,checks)=>({goal:'Observe actual result',observation:'Two independent samples',hypothesis,alternative:'Another hypothesis',intervention:'Inspect sample',falsifier:'Observed result differs',checks});
for(const [name,which] of [['native',candidate],['reference',reference]]) test(name+' alternate exact selectors preserve Run identity and reject ambiguous evidence',()=>{
  const cwd=mkdtempSync(join(tmpdir(),'arc-selector-'));
  const run=(args,success=true)=>invoke(which,cwd,args,success);
  const a=run(['arc','create','--ideal','An independently useful outcome','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Observed useful result'}])]);
  const id=a.arcId;
  const plan1=run(['arc','plan',id,'--question',question,'--prediction',JSON.stringify(prediction('first hypothesis',['Observe source']))]);
  const target='recipient',revision='rev-1';
  const base=['arc','assign',id,'--target',target,'--revision',revision];
  const first=run(base);
  const p1=[id,plan1.loopId,plan1.turnId].join('/');
  assert.equal(first.address.startsWith(p1+'/'),true);
  assert.equal(run([...base,'--question',question,'--hypothesis','first hypothesis']).address,first.address);
  const plan2=run(['arc','plan',id,'--question',question,'--prediction',JSON.stringify(prediction('second hypothesis',['Observe source','Observe independent result']))]);
  run(base,false);
  run([...base,'--question',question],false);
  run([...base,'--hypothesis','does not exist'],false);
  const second=run([...base,'--question',question,'--hypothesis','second hypothesis']);
  const third=run([...base,'--plan',p1,'--sample','repeat']);
  assert.notEqual(third.address,first.address);assert.notEqual(second.address,first.address);
  run(['arc','observe',id,'--address',first.address,'--facts',JSON.stringify([{outcome:'PASS',observed:'Source observed',evidence:'fixture:one'}])]);
  // Only one completed receipt; open assignments cannot steal a fact selection.
  const verified=run(['arc','verify',id,'--question',question,'--target',target,'--revision',revision]);
  assert.equal(verified.assignment.runId,first.assignment.runId);
  assert.equal(verified.assignment.turnId,first.assignment.turnId);
  run(['arc','decide',id,'--hypothesis','first hypothesis','--target',target,'--revision',revision,'--decision','keep','--reason','Observed source']);
  const assessed=run(['arc','assess',id,'--judgement',JSON.stringify({summary:'One observed check',verdict:'open',evidence:[{criterionId:'ISC-1',hypothesis:'first hypothesis',target,revision}]})]);
  assert.equal(assessed.evidence[0].checkId,'check-0001');
  assert.equal(assessed.evidence[0].runId,first.assignment.runId);
  run(['arc','observe',id,'--address',third.address,'--facts',JSON.stringify([{outcome:'PASS',observed:'Repeat observed',evidence:'fixture:repeat'}])]);
  run(['arc','verify',id,'--hypothesis','first hypothesis','--target',target,'--revision',revision],false);
  assert.equal(run(['arc','verify',id,'--hypothesis','first hypothesis','--sample','repeat']).assignment.runId,third.assignment.runId);
  run(['arc','verify',id,'--address',first.address,'--sample','repeat'],false);
  run(['arc','verify',id,'--address',first.address,'--check-id','check-9999'],false);
  run(['arc','observe',id,'--address',second.address,'--facts',JSON.stringify([{id:'check-0001',outcome:'PASS',observed:'Source observed',evidence:'fixture:two'},{id:'check-0002',outcome:'PASS',observed:'Independent result observed',evidence:'fixture:three'}])]);
  const p2=[id,plan2.loopId,plan2.turnId].join('/');
  run(['arc','assess',id,'--judgement',JSON.stringify({summary:'Ambiguous omitted check',verdict:'open',evidence:[{criterionId:'ISC-1',plan:p2,target,revision}]})],false);
  const exact=run(['arc','assess',id,'--judgement',JSON.stringify({summary:'Explicit check',verdict:'open',evidence:[{criterionId:'ISC-1',plan:p2,target,revision,checkId:'check-0002'}]})]);
  assert.equal(exact.evidence[0].checkId,'check-0002');
});
