import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, chmodSync } from 'node:fs';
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
  const lineage=id=>invoke(cli,dir,['vision','show','--isc',id]);
  const decision=address=>invoke(cli,dir,['vision','show','--decision',address]);
  const baseDir=join(dir,'.arc-loop','vision','versions');
  const recordPath=v=>join(baseDir,v,'vision.json');
  const snapshots=()=>Object.fromEntries(readdirSync(baseDir).sort().map(v=>[v,readFileSync(recordPath(v),'utf8')]));
  const change=(base,operation,reason,success=true)=>invoke(cli,dir,['vision','change','--payload',JSON.stringify({base:{version:base.vision.version,sha256:base.sha256},reason,operation})],success);
  const a=invoke(cli,dir,['vision','record','--payload',JSON.stringify(fixture)]);
  assert.equal(a.progress.reached,0); assert.equal(a.progress.total,1);
  assert.deepEqual(show(),a);
  const initialBytes=readFileSync(recordPath('vision-000001'),'utf8');
  const beforeInvalid=snapshots();
  invoke(cli,dir,['vision','record','--payload',JSON.stringify({...fixture,unexpected:'reject'})],false);
  invoke(cli,dir,['vision','record','--payload',JSON.stringify(fixture).replace('"phase":"explore"','"phase":"explore","phase":"duplicate"')],false);
  assert.deepEqual(snapshots(),beforeInvalid);
  const rev={kind:'revise',idealState:{...fixture.idealState,l1:'Native Vision and Arc lifecycle'}};
  const b=change(a,rev,'Clarify target'); const afterRev=snapshots(); assert.deepEqual(change(a,rev,'Clarify target'),b); assert.deepEqual(snapshots(),afterRev);
  change(a,{kind:'revise',idealState:{...fixture.idealState,l1:'Conflicting stale input'}},'Wrong base',false);
  const c=change(b,{kind:'add',criterion:nextCriterion},'New product criterion');
  change(c,{kind:'add',criterion:nextCriterion},'Duplicate id',false);
  const d=change(c,{kind:'replace',id:'ISC-2',criterion:replacement},'Replace outdated condition');
  const e=change(d,{kind:'archive',id:'ISC-3'},'No longer active');
  assert.equal(e.progress.total,1); assert.equal(e.progress.reached,0);
  assert.deepEqual(show('vision-000001'),a);
  assert.deepEqual(show(),e);
  assert.equal(readFileSync(recordPath('vision-000001'),'utf8'),initialBytes);
  const beforeInvalidChange=snapshots();
  change(e,{kind:'archive',id:'ISC-1'},'Cannot archive active milestone without replacement',false);
  const unproven={...e.vision,version:'vision-000006',previous:{version:e.vision.version,sha256:e.sha256},criteria:[...e.vision.criteria,{...nextCriterion,id:'ISC-4',verification:'Unproven new condition'}]};
  invoke(cli,dir,['vision','record','--payload',JSON.stringify(unproven)],false);
  assert.deepEqual(snapshots(),beforeInvalidChange);
  const replacement4={...replacement,id:'ISC-4'};
  change(e,{kind:"confirm",id:"ISC-1",verification:"Invalid test source",source:{kind:"nonsense",reviewId:"bad",arcId:"bad",decisionId:"bad"}},"Reject malformed verification source",false);
  change(e,{kind:"confirm",id:"ISC-1",verification:""},"Reject empty verification",false);
  invoke(cli,dir,["vision","record","--payload",JSON.stringify({...e.vision,version:"vision-000006",previous:{version:e.vision.version,sha256:e.sha256},criteria:e.vision.criteria.map(c=>c.id==="ISC-1"?{...c,probe:{...c.probe,check:"Tampered criterion probe"}}:c)})],false);
  invoke(cli,dir,["vision","record","--payload",JSON.stringify({...e.vision,version:"vision-000006",previous:{version:e.vision.version,sha256:e.sha256},criteria:e.vision.criteria.map(c=>c.id==="ISC-3"?Object.fromEntries(Object.entries(c).filter(([k])=>k!=="archive")):c)})],false);
  assert.deepEqual(snapshots(),beforeInvalidChange);
  const f=change(e,{kind:'replace',id:'ISC-1',criterion:replacement4,milestone:{name:'Updated milestone',criteria:['ISC-4'],context:'Explicit owner change'}},'Replace active condition and update milestone');
  const g=change(f,{kind:'confirm',id:'ISC-4',verification:'The synthetic acceptance condition is explicitly accepted by the test owner'},'Explicit test confirmation');
  const h=change(g,{kind:'revoke',id:'ISC-4'},'Revise the test conclusion');
  assert.equal(h.progress.reached,0);
  const l1=lineage('ISC-1'), l4=lineage('ISC-4'), d0=decision('vision-000008/decisions/0'), d1=decision('vision-000008/decisions/1');
  assert.equal(l1.status,'archived'); assert.equal(l4.confirmation.recorded,false);
  const records=snapshots(); assert.equal(records['vision-000001'],initialBytes);
  // Deliberate external corruption in a disposable test project, never a production record edit.
  const corrupt={...a.vision,name:'Tampered original content'};
  chmodSync(recordPath('vision-000001'),0o600);
  writeFileSync(recordPath('vision-000001'),JSON.stringify(corrupt));
  invoke(cli,dir,['vision','show'],false);
  return {a,b,c,d,e,f,g,h,l1,l4,d0,d1,records};
}
test('actual reference and native Blood Vision lifecycle',()=> {
  const left=exercise(reference,mkdtempSync(join(tmpdir(),'reference-vision-')));
  const right=exercise(candidate,mkdtempSync(join(tmpdir(),'blood-vision-')));
  assert.deepEqual(right,left);
});
