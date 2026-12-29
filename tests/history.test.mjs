import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,chmodSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const candidate=process.env.BLOOD_CLI, reference=process.env.REFERENCE_CLI;
assert.ok(candidate&&reference);
const invoke=(cli,root,args,ok=true)=>{
 const r=spawnSync(cli===reference?process.execPath:cli,cli===reference?[cli,...args,'--format','json']:args,{cwd:root,encoding:'utf8'});
 if(!ok){assert.notEqual(r.status,0,r.stdout);return}
 assert.equal(r.status,0,r.stderr||r.stdout);return JSON.parse(r.stdout);
};
const git=(root,...args)=>{const r=spawnSync('git',['-c','user.name=History Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','-c','core.hooksPath=/dev/null',...args],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r.stdout.trim()};
const criterion=(id,text)=>({id,criterion:text,probe:{type:'test',check:text,threshold:'Recipient assertion holds',tool:'Native process receipt'}});
const vision={schemaVersion:1,version:'vision-000001',name:'History Fixture',phase:'explore',idealState:{l1:'Inspect concrete results',l2:'Read progress',l3:'Make informed decisions'},jobs:'Understand product history',problem:'Results get lost',vision:'Keep historical evidence',outOfScope:'External deployment',language:'English',principles:'Observe evidence',constraints:'Synthetic data',criteria:[criterion('ISC-1','Recipient result is visible'),criterion('ISC-2','An independent condition is visible')],fog:['Which result?'],milestone:{name:'Visible result',criteria:['ISC-1','ISC-2'],context:'Verify concrete result'},testStrategyContext:'Actual process receipts',decisions:['Preserve evidence'],verificationContext:'Native process',references:'Arc Loop 0.41.1'};
const snapshot=root=>Object.fromEntries(readdirSync(join(root,'.arc-loop'),{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>{const p=join(x.parentPath??x.path,x.name);return [p,readFileSync(p).toString('base64')]}));
test('pending, negative citations, damaged evidence and immutable snapshot controls',()=>{
 const root=mkdtempSync(join(tmpdir(),'blood-history-reference-'));
 const run=args=>invoke(reference,root,args), blood=args=>invoke(candidate,root,args);
 git(root,'init','--initial-branch=main');
 const v=run(['vision','record','--payload',JSON.stringify(vision)]);
 const arc=run(['arc','create','--ideal','Recipient can inspect its result','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Concrete process exits successfully'}]),'--vision',JSON.stringify({version:v.vision.version,contributions:[{arcCriterionId:'ISC-1',visionCriterionId:'ISC-1'}]})]);
 const a=arc.arcId, plan=run(['arc','plan',a,'--question','Does the actual recipient accept output?','--prediction',JSON.stringify({goal:'Confirm explicit result',observation:'Recipient checks output',hypothesis:'Correct output is accepted',alternative:'Wrong output fails',intervention:'Execute recipient assertion',falsifier:'Recipient rejects proposed output',checks:['Concrete process exits successfully']})]);
 const planAddress=[a,plan.loopId,plan.turnId].join('/');
 const recordCommit=msg=>{git(root,'add','.arc-loop');git(root,'commit','-m',msg);return git(root,'rev-parse','HEAD')};
 const base=recordCommit('Frozen Vision and plan');
 const assign=target=>run(['arc','assign',a,'--plan',planAddress,'--target',target,'--revision',base]);
 const first=assign('Rejected recipient');recordCommit('Publish first assignment');
 const runs=['history','runs','--arcs',a],compare=['history','compare','--before',a,'--after',a];
 const pending=run(runs), pendingB=blood(runs);
 assert.equal(pendingB.verified.runs,pending.verified.runs);assert.equal(pendingB.identity.independentDeliveries,pending.identity.independentDeliveries);assert.equal(pendingB.counts.awaitingReturn,pending.counts.awaitingReturn);assert.equal(blood(compare).comparison.status,run(compare).comparison.status);
 let failAddress=first.address;
 for(const [target,value] of [['Rejected recipient','wrong'],['Indeterminate recipient','indeterminate'],['Blocked recipient','blocked'],['Skipped recipient','not-run'],['Accepted recipient','correct']]){
  const assigned=value==='wrong'?first:assign(target);
  if(value!=='wrong')recordCommit('Publish assignment '+target);
  const blocked=value==='blocked',notRun=value==='not-run';
  const result=blocked||notRun?null:spawnSync(process.execPath,['-e','process.exit(process.argv[1]==="correct"?0:process.argv[1]==="indeterminate"?2:1)',value],{encoding:'utf8'});
  const f=blocked||notRun?{id:'check-0001',outcome:blocked?'BLOCKED':'NOT_RUN',reason:blocked?'Synthetic recipient input is missing':'Synthetic recipient was not scheduled'}:{id:'check-0001',outcome:result.status===0?'PASS':result.status===2?'INCONCLUSIVE':'FAIL',observed:'Native process exit '+result.status,evidence:'fixture:process-exit:'+result.status};
  run(['arc','observe',a,'--address',assigned.address,'--facts',JSON.stringify([f])]);recordCommit('Publish result '+target);
  if(value==='correct'){
   const judgement={verdict:'reached',summary:'Observed accepted output after genuine rejection',evidence:[{criterionId:'ISC-1',address:failAddress,checkId:'check-0001'},{criterionId:'ISC-1',address:assigned.address,checkId:'check-0001'}]};
   const assessment=run(['arc','assess',a,'--judgement',JSON.stringify(judgement)]);
   const cases=['history','case',a], pc=run(cases), bc=blood(cases);
   assert.equal(bc.linkedCriteria.status,pc.linkedCriteria.status);
   assert.deepEqual(bc.linkedCriteria.counts.pending,pc.linkedCriteria.counts.pending);
   assert.deepEqual(bc.linkedCriteria.items.map(i=>[i.visionCriterionId,i.status,i.originalRevision.version,i.currentRevision.version]),pc.linkedCriteria.items.map(i=>[i.visionCriterionId,i.status,i.originalRevision.version,i.currentRevision.version]));
   assert.match(bc.linkedCriteria.items[0].conclusionAbsentReason,/decision-000001/);
   assert.ok(pc.linkedCriteria.items[0].conclusionAbsentReason);
   assert.deepEqual(bc.linkedCriteria.items[0].facts.map(x=>[x.checkId,x.source,x.observation.outcome]),pc.linkedCriteria.items[0].facts.map(x=>[x.checkId,x.source,x.observation.outcome]));
   assert.equal(bc.capabilityLayers.recipientResult.summary,pc.capabilityLayers.recipientResult.summary);
   assert.deepEqual(bc.capabilityLayers.recipientResult.basis.map(x=>[x.address,x.checkId,x.outcome,x.source]),pc.capabilityLayers.recipientResult.basis.map(x=>[x.address,x.checkId,x.outcome,x.source]));
   const [arcId,loopId,turnId,runId]=assigned.address.split('/');
   const resultPath=join(root,'.arc-loop','arcs',arcId,'loops',loopId,'turns',turnId,'runs',runId,'result.json');
   run(['memory','add','--payload',JSON.stringify({schemaVersion:3,lessonId:'lesson-000001',statement:'Inspect actual recipient process results.',appliesWhen:'A synthetic recipient reports completion.',reconsiderWhen:'The consumer changes.',source:{kind:'run',arcId,loopId,turnId,runId,resultSha256:createHash('sha256').update(readFileSync(resultPath)).digest('hex')}})]);
   run(['vision','review',a,'--payload',JSON.stringify({decisionId:assessment.decisionId,visionCriterionId:'ISC-1',base:{version:v.vision.version,sha256:v.sha256},outcome:'confirm',reason:'Actual success following negative evidence',verification:'Real process exit 0'})]);
  }
 }
 const pinned=recordCommit('Publish confirmation'), before=snapshot(root);
 for(const rev of [[],['--revision',pinned]]){
  const rr=run([...runs,...rev]),br=blood([...runs,...rev]);assert.deepEqual(br.counts.outcomes,rr.counts.outcomes);assert.deepEqual(br.counts.runStatus,rr.counts.runStatus);assert.deepEqual(br.identity.assessmentCitations,rr.identity.assessmentCitations);assert.equal(br.verified.runs,rr.verified.runs);assert.equal(br.integrity.status,'ok');
  const cv=['history','vision',v.vision.version,'vision-000002',...rev],er=run(cv),ac=blood(cv);assert.deepEqual(ac.delta.confirmed.map(x=>x.id),er.delta.confirmed.map(x=>x.id));assert.equal(ac.delta.confirmed[0].proof.status,'verified');
  const ec=run([...compare,...rev]).comparison,cc=blood([...compare,...rev]).comparison;assert.equal(cc.status,ec.status);assert.deepEqual(cc.ordering.before.rows.map(row=>row.relation),ec.ordering.before.rows.map(row=>row.relation));
  const rc=run(['history','case',a,...rev]),bc=blood(['history','case',a,...rev]);
  assert.equal(bc.capabilityLayers.transfer.status,'unknown');
  assert.deepEqual(bc.capabilityLayers.transfer.lessonsSourcedFromArc.map(x=>[x.lessonId,x.source,x.record]),rc.capabilityLayers.transfer.lessonsSourcedFromArc.map(x=>[x.lessonId,{kind:'run',...x.source},x.record]));
  assert.equal(bc.capabilityLayers.transfer.lessonsSourcedFromArc[0].receiptVerified,true);
  assert.deepEqual(bc.linkedCriteria.counts.confirmed,rc.linkedCriteria.counts.confirmed);
  assert.equal(bc.linkedCriteria.items[0].conclusion.outcome,rc.linkedCriteria.items[0].conclusion.outcome);
 }
 assert.deepEqual(snapshot(root),before);
 const paths=Object.keys(before),observation=paths.find(p=>p.endsWith('/observations.json'));
 chmodSync(observation,0o600);writeFileSync(observation,'{}\n');
 assert.equal(blood(compare).comparison.status,run(compare).comparison.status);
 assert.equal(blood([...runs,'--revision',pinned]).integrity.status,'ok');
 const vision2=paths.find(p=>p.endsWith('/vision-000002/vision.json')),data=JSON.parse(readFileSync(vision2));
 chmodSync(vision2,0o600);data.previous.sha256='0'.repeat(64);writeFileSync(vision2,JSON.stringify(data)+'\n');
 const cv=['history','vision',v.vision.version,'vision-000002'];invoke(reference,root,cv,false);invoke(candidate,root,cv,false);assert.equal(blood([...cv,'--revision',pinned]).delta.confirmed.length,1);
});
test('Vision replacement and revocation',()=>{
 const root=mkdtempSync(join(tmpdir(),'blood-history-vision-')), run=args=>invoke(reference,root,args);
 const v=run(['vision','record','--payload',JSON.stringify(vision)]);
 const change=(base,operation)=>run(['vision','change','--payload',JSON.stringify({base:{version:base.vision.version,sha256:base.sha256},operation,reason:'Synthetic named intent evolution'})]);
 const replaced=change(v,{kind:'replace',id:'ISC-2',criterion:criterion('ISC-3','Replacement condition is visible'),milestone:{name:'Visible result',criteria:['ISC-1','ISC-3'],context:'Explicit replacement'}});
 const confirmed=change(replaced,{kind:'confirm',id:'ISC-3',verification:'Explicit fixture owner confirmation'}),revoked=change(confirmed,{kind:'revoke',id:'ISC-3'});
 for(const [a,b] of [[v,replaced],[replaced,confirmed],[confirmed,revoked]]){const args=['history','vision',a.vision.version,b.vision.version],expected=run(args),actual=invoke(candidate,root,args);for(const kind of ['added','archived','changed','confirmed','revoked'])assert.deepEqual(actual.delta[kind].map(x=>x.id),expected.delta[kind].map(x=>x.id));assert.deepEqual(actual.denominators.active,expected.denominators.active);assert.deepEqual(actual.denominators.confirmed,expected.denominators.confirmed)}
});

