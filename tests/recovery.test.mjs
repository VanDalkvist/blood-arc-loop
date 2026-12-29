import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,existsSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const reference=process.env.REFERENCE_CLI,candidate=process.env.BLOOD_CLI;
assert.ok(reference&&candidate);
const criterion=(id,text)=>({id,criterion:text,probe:{type:'test',check:text,threshold:'Recipient actually observes status',tool:'native fixture'}});
const vision={schemaVersion:1,version:'vision-000001',name:'Release operation',phase:'explore',idealState:{l1:'Receipt available to recipient',l2:'Trustworthy release operation',l3:'A developer can make a grounded decision'},jobs:'Recover pending release evidence',problem:'Work stopped before evidence arrived',vision:'A dependable release',outOfScope:'External deploy',language:'English',principles:'Observe actual facts',constraints:'Synthetic only',criteria:[criterion('ISC-1','Release receipt is complete'),criterion('ISC-2','Package checksum is recorded')],fog:['Receipt status'],milestone:{name:'First',criteria:['ISC-1','ISC-2'],context:'Product'},testStrategyContext:'Actual fixture',decisions:['Initial direction'],verificationContext:'Only evidence',references:'Arc Loop 0.41.1'};
const prediction=(purpose)=>({goal:purpose,observation:'Prior source record',hypothesis:'Collect actual recipient fact',alternative:'The receipt is still missing',intervention:'Ask for actual artifact receipt',falsifier:'No received artifact',checks:['Recipient fact supplied']});
const hash=x=>createHash('sha256').update(x).digest('hex');
function runCLI(cli,dir,args,ok=true){const bin=cli===reference?process.execPath:cli;const full=cli===reference?[cli,...args,'--format','json']:args;const r=spawnSync(bin,full,{cwd:dir,encoding:'utf8'});console.log(JSON.stringify({instrument:cli===reference?'reference':'blood',args:args.slice(0,2),status:r.status,diagnostic:r.stderr.slice(0,200)}));if(!ok){assert.notEqual(r.status,0);return}assert.equal(r.status,0,r.stderr||r.stdout);return JSON.parse(r.stdout)}
function files(dir){const root=join(dir,'.arc-loop');return Object.fromEntries(readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.json')).sort().map(p=>[p,hash(readFileSync(join(root,p)))]))}
function exercise(cli,dir){
 const run=(args,ok=true)=>runCLI(cli,dir,args,ok);
 const v=run(['vision','record','--payload',JSON.stringify(vision)]);
 const arc=(ideal,criterionId)=>run(['arc','create','--ideal',ideal,'--criteria',JSON.stringify([{id:'ISC-1',criterion:ideal}]),'--vision',JSON.stringify({version:v.vision.version,contributions:[{arcCriterionId:'ISC-1',visionCriterionId:criterionId}]})]);
 const target=arc('Recover release receipt after interruption','ISC-1');
 const other=arc('Record package checksum','ISC-2');
 const plan=(a)=>run(['arc','plan',a.arcId,'--question','Can the actual recipient fact be recorded?','--prediction',JSON.stringify(prediction(a.idealState))]);
 const targetPlan=plan(target), otherPlan=plan(other);
 const address=(a,p)=>[a.arcId,p.loopId,p.turnId].join('/');
 const assign=(a,p,revision)=>run(['arc','assign',a.arcId,'--plan',address(a,p),'--target',a.idealState,'--revision',revision]);
 const failure=assign(target,targetPlan,'report-before-correction');
 const pending=assign(target,targetPlan,'report-after-correction');
 const done=assign(other,otherPlan,'checksum-revision');
 const returnFact=(a,x,outcome,observed)=>run(['arc','observe',a.arcId,'--address',x.address,'--facts',JSON.stringify([{id:'check-0001',outcome,observed,evidence:'synthetic recipient observation'}])]);
 returnFact(target,failure,'FAIL','Recipient did not receive complete artifact');
 const runPath=join(dir,'.arc-loop','arcs',target.arcId,'loops',targetPlan.loopId,'turns',targetPlan.turnId,'runs',failure.assignment.runId,'result.json');
 const lesson={schemaVersion:3,lessonId:'lesson-000001',title:'Release receipt recipient readback',statement:'Do not infer delivery from an acknowledgement. Ask the actual recipient for its artifact.',appliesWhen:'The release receipt returned only acknowledgement.',reconsiderWhen:'Recipient readback arrives or the delivery contract changes.',source:{kind:'run',arcId:target.arcId,loopId:targetPlan.loopId,turnId:targetPlan.turnId,runId:failure.assignment.runId,resultSha256:hash(readFileSync(runPath))},moments:['handover']};
 run(['memory','add','--payload',JSON.stringify(lesson)]);

 run(['arc','decide',target.arcId,'--address',failure.address,'--decision','Do not retry uncertain work','--reason','Wait for the addressed correction receipt']);
 returnFact(other,done,'PASS','Checksum delivered');
 run(['arc','assess',other.arcId,'--judgement',JSON.stringify({verdict:'reached',summary:'Checksum delivered',evidence:[{criterionId:'ISC-1',address:done.address,checkId:'check-0001'}]})]);
 const changed=run(['vision','change','--payload',JSON.stringify({base:{version:v.vision.version,sha256:v.sha256},reason:'Clarify next product intent',operation:{kind:'revise',idealState:{...vision.idealState,l3:'Keep the exact release receipt from the corrected revision'}}})]);
 const before=files(dir);
 // Literal task, no supplied Arc ID. This is read-only orientation; the
 // fresh executor chooses a candidate from actual native output.
 const task='release receipt';
 const prepare=run(['prepare','--query',task,'--moment','handover']);
 assert.equal(prepare.vision.version,changed.vision.version);
 assert.equal(prepare.arcs.status,'ready');assert.equal(prepare.arcs.items.length,1);
 assert.ok(prepare.lessons.items.some(x=>x.id===lesson.lessonId),'Relevant lesson omitted at cold preparation');
 const prior=run(['memory','show',lesson.lessonId]);assert.deepEqual(prior.source,lesson.source);assert.equal(prior.reconsiderWhen,lesson.reconsiderWhen);
 const selected=prepare.arcs.items[0];
 assert.equal(selected.arcId,target.arcId);assert.equal(selected.vision.version,v.vision.version);
 assert.equal(selected.orientation.verdict,'unknown');
 const unassessed=selected.orientation.unassessedFacts.find(x=>x.outcome==='FAIL');
 assert.equal(unassessed.address,failure.address);assert.equal(unassessed.observed,'Recipient did not receive complete artifact');
 const wait=selected.orientation.pendingReturns[0];
 assert.equal(wait.address,pending.address);assert.equal(wait.state,'AWAITING_RETURN');
 assert.equal(wait.missing[0].id,'check-0001');assert.ok(wait.continueWith.cli.endsWith('--facts <JSON>'));
 const inspect=run(['arc','show',selected.arcId]);assert.equal(inspect.orientation.pendingReturns[0].address,pending.address);
 const noMatch=run(['prepare','--query','unrelated nonexistent task']);assert.equal(noMatch.arcs.status,'no_match');assert.equal(noMatch.arcs.items.length,0);
 const all=run(['prepare']);assert.equal(all.arcs.items.length,2);
 const reached=all.arcs.items.find(x=>x.arcId===other.arcId);
 assert.equal(reached.orientation.verdict,'reached');
 const comparison=run(['vision','compare',other.arcId]);assert.deepEqual(comparison.reassessment.pendingCriterionIds,['ISC-2']);
 const targeted=run(['prepare','--isc','ISC-1']);assert.equal(targeted.vision.criteria.items[0].id,'ISC-1');assert.equal(targeted.contributions.items[0].arcId,target.arcId);
 const page=run(['prepare','--limit','1','--offset','1']);assert.equal(page.arcs.status,'truncated');assert.equal(page.arcs.items.length,1);
 assert.deepEqual(files(dir),before,'Read-only orientation unexpectedly mutated records');
 // No automatic repeat: return is still pending, and an ambiguous call
 // must refuse rather than redirect old evidence.
 run(['arc','observe',selected.arcId,'--facts',JSON.stringify([{id:'check-0001',outcome:'FAIL',observed:'Old return',evidence:'old observation'}])],false);
 assert.deepEqual(files(dir),before);
 return {vision:prepare.vision.version,pin:selected.vision.version,relevant: selected.idealState,failed:{outcome:unassessed.outcome,observed:unassessed.observed,address:unassessed.address},pending:{address:wait.address,state:wait.state,missing:wait.missing.map(c=>c.id)},next:wait.continueWith.cli,reached:reached.orientation.verdict,reviewPending:comparison.reassessment.pendingCriterionIds,noMatch:noMatch.arcs.status};
}
test('cold explicit recovery preserves actual pending and negative evidence',()=>{let dirs=[mkdtempSync(join(tmpdir(),'reference-recovery-')),mkdtempSync(join(tmpdir(),'blood-recovery-'))];try{const left=exercise(reference,dirs[0]),right=exercise(candidate,dirs[1]);assert.deepEqual(right,left);console.log(JSON.stringify({coldRecovery:right}));}finally{if(process.env.BLOOD_RECOVERY_KEEP==='1')console.log(JSON.stringify({retainedSyntheticProjects:dirs}));else for(const d of dirs)rmSync(d,{recursive:true,force:true})}});
