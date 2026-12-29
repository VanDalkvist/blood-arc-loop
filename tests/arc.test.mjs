import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const candidate = process.env.BLOOD_CLI;
const reference = process.env.REFERENCE_CLI;
assert.ok(candidate && reference, 'Set BLOOD_CLI to the native executable and REFERENCE_CLI to the pinned Arc Loop CLI');
const hash = data => createHash('sha256').update(data).digest('hex');
const criterion = (id, text) => ({ id, criterion: text, probe: {type:'test',check:text,threshold:'Recipient checks pass on both inputs',tool:'release readiness CLI consumer'} });
const vision = {
  schemaVersion:1, version:'vision-000001', name:'Release readiness', phase:'explore',
  idealState:{l1:'Deployment automation makes a trustworthy readiness decision',l2:'Release checks communicate clear actions',l3:'Reduce unsafe and ambiguous releases'},
  jobs:'Decide whether a release is deployable', problem:'Exit zero alone cannot distinguish blocked releases',
  vision:'Machine-readable release evidence with actionable failed checks', outOfScope:'Deploying to production',
  language:'English', principles:'Observe the actual recipient', constraints:'Synthetic release manifests, no external deployment',
  criteria:[criterion('ISC-1','Automation receives an explicit readiness state and actionable failed checks'),criterion('ISC-2','The release report can be delivered to external notification channels')],
  fog:['Which readiness fields are needed?'], milestone:{name:'Trustworthy release report',criteria:['ISC-1','ISC-2'],context:'Start with recipient decision'},
  testStrategyContext:'Execute consumer on healthy and failing manifest', decisions:['Verify actual outputs before judging'], verificationContext:'Observed tests only', references:'Arc Loop 0.41.1'
};
const local = [{id:'ISC-1',criterion:'Both healthy and failing manifests yield the correct explicit readiness boolean'},{id:'ISC-2',criterion:'Both manifests yield failedChecks with actionable reasons, including an empty array when ready'}];
const question = 'Will the release readiness command give deployment automation both a verdict and actionable failures?';
const prediction = {goal:'Preserve the release decision and expose failed checks',observation:'Automation needs a machine-readable verdict and concrete failure reasons',hypothesis:'Expose failedChecks in JSON alongside ready',alternative:'A report with only ready leaves consumers unable to act',intervention:'Change the report producer and rerun the recipient contract tests',falsifier:'Any incorrect ready value, missing failedChecks or missing actionable reason on either manifest',checks:local.map(x=>x.criterion)};
const target = 'release readiness recipient contract';
const keys = (value, names) => Object.fromEntries(names.map(name=>[name,value[name]]));

function invoke(cli, dir, args, success=true) {
  const cmd = cli===reference ? process.execPath : cli;
  const full = cli===reference ? [cli,...args,'--format','json'] : args;
  const r = spawnSync(cmd,full,{cwd:dir,encoding:'utf8'});
  console.log(JSON.stringify({instrument:cli===reference?'reference':'blood',args:args.slice(0,2),status:r.status,diagnostic:r.stderr.slice(0,220)}));
  assert.equal(r.error,undefined);
  if(!success){assert.notEqual(r.status,0,JSON.stringify(args));return}
  assert.equal(r.status,0,r.stderr || r.stdout);
  return JSON.parse(r.stdout);
}
function command(dir, bin, args, env = process.env) {
  const r=spawnSync(bin,args,{cwd:dir,env,encoding:'utf8'});
  assert.equal(r.error,undefined);
  return r;
}
function git(dir,...args) {
  const r=command(dir,'git',['-c','user.name=Release Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','-c','core.hooksPath=/dev/null',...args],{...process.env,GIT_AUTHOR_DATE:'2026-01-01T12:00:00Z',GIT_COMMITTER_DATE:'2026-01-01T12:00:00Z'});
  assert.equal(r.status,0,r.stderr); return r.stdout.trim();
}
const baseline = "const manifest=JSON.parse(process.argv[2]);\nconst failed=manifest.checks.filter(c=>!c.passed).map(c=>({name:c.name,reason:c.reason}));\nconsole.log(JSON.stringify({ready:failed.length===0}));\n";
const corrected = baseline.replace('{ready:failed.length===0}', '{ready:failed.length===0,failedChecks:failed}');
const inputs = [{checks:[{name:'unit',passed:true},{name:'schema',passed:true}]},{checks:[{name:'unit',passed:true},{name:'schema',passed:false,reason:'Apply the missing migration before deploy'}]}];
function productCommit(dir, code, message) {
  writeFileSync(join(dir,'report.mjs'),code);
  git(dir,'add','report.mjs');
  git(dir,'commit','-m',message);
  return git(dir,'rev-parse','HEAD');
}
// The product producer really runs. Its recipient actually parses stdout and
// asserts the two independent conditions; its failure is not fabricated.
function measure(dir, revision) {
  assert.equal(git(dir,'rev-parse','HEAD'),revision);
  const receipts=inputs.map(input=>{
    const run=command(dir,process.execPath,['report.mjs',JSON.stringify(input)]);
    assert.equal(run.status,0,run.stderr);
    return {input,exit:run.status,stdout:run.stdout,stdoutSha256:hash(run.stdout)};
  });
  const result = receipts.map(r=>JSON.parse(r.stdout));
  const outcomes = [
    () => {assert.equal(result[0].ready,true);assert.equal(result[1].ready,false)},
    () => {assert.deepEqual(result[0].failedChecks,[]);assert.deepEqual(result[1].failedChecks,[{name:'schema',reason:'Apply the missing migration before deploy'}])}
  ].map((check,i)=>{
    try {check();return {id:'check-000'+(i+1),outcome:'PASS',observed:'Actual recipient assertions passed on healthy and failing reports'}}
    catch(e){return {id:'check-000'+(i+1),outcome:'FAIL',observed:'Actual recipient assertion failed: '+e.message}}
  });
  const receipt={revision,command:'node report.mjs <manifest-json>',receipts,outcomes};
  const receiptPath='receipts/'+revision+'.json';
  const content=JSON.stringify(receipt,null,2)+'\n';
  mkdirSync(join(dir,'receipts'),{recursive:true}); writeFileSync(join(dir,receiptPath),content);
  return outcomes.map(f=>({...f,evidence:receiptPath+'#sha256='+hash(content)}));
}
function tree(dir, base='.arc-loop') {
  const root=join(dir,base), output={};
  if(!existsSync(root)) return output;
  function walk(rel) {
    for(const entry of readdirSync(join(root,rel),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
      const next=join(rel,entry.name);
      if(entry.isDirectory()) walk(next);
      else if(entry.name.endsWith('.json')) output[next]=hash(readFileSync(join(root,next)));
    }
  }
  walk('');return output;
}
function verifyReceipt(dir,address,receipt) {
  const [a,l,t,r]=address.split('/');
  const path=join(dir,'.arc-loop','arcs',a,'loops',l,'turns',t,'runs',r);
  const data = file => readFileSync(join(path,file+'.json'));
  assert.equal(receipt.result.assignmentSha256,hash(data('assignment')));
  assert.equal(receipt.result.observationsSha256,hash(data('observations')));
  assert.equal(receipt.observations.assignmentSha256,hash(data('assignment')));
  assert.equal(receipt.state,'VERIFIED');
  assert.equal(receipt.assignment.runId,r);
  assert.match(receipt.assignment.instrument?.sourceSha256,/^[a-f0-9]{64}$/);
  return hash(data('result'));
}
const stableReceipt=r=>({
  assignment:keys(r.assignment,['arcId','loopId','turnId','runId','target','revision','sample','checks']),
  observations:r.observations.checks, result:keys(r.result,['status','counts','failedIds','unresolvedIds']), state:r.state
});
function exercise(cli,dir) {
  const run=(args,success=true)=>invoke(cli,dir,args,success);
  const negative=(args)=>{const before=tree(dir);run(args,false);assert.deepEqual(tree(dir),before,'Rejected operation mutated persisted records')};
  const record=run(['vision','record','--payload',JSON.stringify(vision)]);
  assert.equal(record.progress.reached,0);
  const initialVisionHash=hash(readFileSync(join(dir,'.arc-loop','vision','versions','vision-000001','vision.json')));
  const binding={version:record.vision.version,contributions:local.map(c=>({arcCriterionId:c.id,visionCriterionId:'ISC-1'}))};
  const arc=run(['arc','create','--ideal','Release automation receives a trustworthy readiness report','--criteria',JSON.stringify(local),'--vision',JSON.stringify(binding)]);
  assert.equal(arc.vision.sha256,record.sha256);
  assert.deepEqual(arc.vision.contributions,binding.contributions);
  const a=arc.arcId;
  const plan=run(['arc','plan',a,'--question',question,'--prediction',JSON.stringify(prediction)]);
  const planAddress=[a,plan.loopId,plan.turnId].join('/');
  assert.equal(plan.falsifier,prediction.falsifier);
  assert.deepEqual(plan.checks.map(c=>c.criterion),prediction.checks);
  const frozen=tree(dir);
  git(dir,'init','--initial-branch=main');
  const baselineRev=productCommit(dir,baseline,'Initial readiness report');
  const assign=(rev,targetName=target)=>run(['arc','assign',a,'--plan',planAddress,'--target',targetName,'--revision',rev]);
  const first=assign(baselineRev);
  assert.deepEqual(assign(baselineRev).assignment,first.assignment);
  const partial=assign(baselineRev,'Independent recipient handoff');
  assert.notEqual(first.address,partial.address);
  assert.equal(first.assignment.revision,baselineRev);
  const facts=measure(dir,baselineRev);
  assert.deepEqual(facts.map(f=>f.outcome),['PASS','FAIL']);
  const observe=(address,rev,f)=>run(['arc','observe',a,'--address',address,'--revision',rev,'--facts',JSON.stringify(f)]);
  negative(['arc','observe',a,'--facts',JSON.stringify(facts)]);
  negative(['arc','observe',a,'--address',first.address,'--revision','wrong-revision','--facts',JSON.stringify(facts)]);
  negative(['arc','observe',a,'--address',first.address,'--facts',JSON.stringify([{...facts[0],id:'check-9999'},facts[1]])]);
  const failed=observe(first.address,baselineRev,facts);
  assert.equal(failed.result.status,'FAILED');
  const failedDigest=verifyReceipt(dir,first.address,failed);
  if(cli!==reference) assert.equal(failed.assignment.instrument.sourceSha256,hash(readFileSync(cli)), 'Actual native executable identity');
  assert.deepEqual(stableReceipt(run(['arc','verify',a,'--address',first.address,'--check-id','check-0001'])),stableReceipt(failed));
  negative(['arc','verify',a,'--address',first.address,'--check-id','check-9999']);
  negative(['arc','decide',a,'--address',first.address,'--check-id','check-9999','--decision','Invalid check','--reason','Must reject unknown check']);
  negative(['arc','verify',a,'--address',first.address,'--unsupported-option','x']);
  assert.deepEqual(stableReceipt(run(['arc','verify',a,'--address',first.address])),stableReceipt(failed));
  const failedSnapshot=tree(dir);
  assert.deepEqual(stableReceipt(observe(first.address,baselineRev,facts)),stableReceipt(failed));
  assert.deepEqual(tree(dir),failedSnapshot);
  negative(['arc','observe',a,'--address',first.address,'--facts',JSON.stringify([facts[0],{...facts[1],outcome:'PASS'}])]);
  const incomplete=observe(partial.address,baselineRev,[facts[0],{id:'check-0002',outcome:'NOT_RUN',reason:'Independent handoff did not execute the second assertion'}]);
  assert.equal(incomplete.result.status,'INCOMPLETE');
  verifyReceipt(dir,partial.address,incomplete);
  const choice=run(['arc','decide',a,'--address',first.address,'--decision','Correct the report producer','--reason','The recipient observed the missing failedChecks field']);
  assert.equal(choice.resultSha256,failedDigest);
  const judge=(verdict,evidence,summary)=>({verdict,summary,evidence});
  const cite=(criterionId,address,checkId)=>({criterionId,address,checkId});
  const rejected=(evidence)=>negative(['arc','assess',a,'--judgement',JSON.stringify(judge('reached',evidence,'Insufficient evidence must not reach'))]);
  rejected([cite('ISC-1',first.address,'check-0001'),cite('ISC-2',first.address,'check-0002')]);
  rejected([cite('ISC-1',partial.address,'check-0001'),cite('ISC-2',partial.address,'check-0002')]);
  assert.notEqual(run(['arc','show',a]).position.verdict,'reached');
  const edited=run(['vision','change','--payload',JSON.stringify({base:{version:record.vision.version,sha256:record.sha256},reason:'Revise independent delivery condition',operation:{kind:'replace',id:'ISC-2',criterion:criterion('ISC-3','Report delivery uses an explicit configured notification channel'),milestone:{name:'Trustworthy release report',criteria:['ISC-1','ISC-3'],context:'Revise only the independent delivery condition'}}})]);
  assert.equal(edited.vision.version,'vision-000002');
  assert.equal(edited.vision.criteria.find(c=>c.id==='ISC-2').archive!==undefined,true);
  assert.equal(edited.vision.criteria.find(c=>c.id==='ISC-3').verification,undefined);
  assert.deepEqual(stableReceipt(run(['arc','verify',a,'--address',first.address])),stableReceipt(failed));
  const historicalLineage=run(['vision','show','--isc','ISC-1']);
  assert.ok(historicalLineage.contributions.every(c=>c.originalVision.version===record.vision.version));
  const correctedRev=productCommit(dir,corrected,'Expose actionable failures');
  assert.notEqual(correctedRev,baselineRev);
  const second=assign(correctedRev);
  assert.notEqual(second.address,first.address);
  const passing=measure(dir,correctedRev);
  assert.deepEqual(passing.map(f=>f.outcome),['PASS','PASS']);
  const satisfied=observe(second.address,correctedRev,passing);
  assert.equal(satisfied.result.status,'SATISFIED');
  const passedDigest=verifyReceipt(dir,second.address,satisfied);
  const beforeRead=tree(dir);
  assert.deepEqual(stableReceipt(run(['arc','verify',a,'--address',second.address])),stableReceipt(satisfied));
  assert.deepEqual(tree(dir),beforeRead);
  assert.deepEqual(stableReceipt(run(['arc','verify',a,'--address',first.address])),stableReceipt(failed));
  const acceptedChoice=run(['arc','decide',a,'--address',second.address,'--decision','Accept the tested report contract','--reason','The actual recipient passed both checks on the corrected product revision']);
  assert.equal(acceptedChoice.resultSha256,passedDigest);
  rejected([cite('ISC-1',first.address,'check-0001'),cite('ISC-2',second.address,'check-0002')]);
  const assessment=run(['arc','assess',a,'--judgement',JSON.stringify(judge('reached',[cite('ISC-1',second.address,'check-0001'),cite('ISC-2',second.address,'check-0002')],'Both actual recipient checks passed in one addressed corrected run'))]);
  assert.equal(assessment.verdict,'reached');
  assert.equal(assessment.evidence.length,2);
  assert.ok(assessment.evidence.every(e=>e.resultSha256===passedDigest));
  // Every CLI invocation is a fresh process. Stop after the assessment, then
  // reconstruct the pending review from records without any conversation state.
  assert.equal(run(['vision','show']).progress.reached,0);
  const show=run(['arc','show',a]);
  assert.equal(show.position.verdict,'reached');
  assert.deepEqual(show.reassessment.pendingCriterionIds,['ISC-1']);
  assert.deepEqual(show.loops[0].turns[0].runs.map(r=>r.status),['FAILED','INCOMPLETE','SATISFIED']);
  const compare=run(['vision','compare',a]);
  assert.deepEqual(compare.reassessment.pendingCriterionIds,['ISC-1']);
  assert.equal(compare.distinct.find(x=>x.visionCriterionId==='ISC-1').facts.length,2);
  const reviewRequest={decisionId:assessment.decisionId,visionCriterionId:'ISC-1',base:{version:edited.vision.version,sha256:edited.sha256},outcome:'confirm',reason:'The actual consumer passed both linked local criteria on one corrected product revision',verification:'Real product receipt '+passing[0].evidence};
  negative(['vision','review',a,'--payload',JSON.stringify({...reviewRequest,visionCriterionId:'ISC-2'})]);
  negative(['vision','review',a,'--payload',JSON.stringify({...reviewRequest,base:{version:edited.vision.version,sha256:'0'.repeat(64)}})]);
  const review=run(['vision','review',a,'--payload',JSON.stringify(reviewRequest)]);
  assert.equal(review.review.outcome,'confirm');
  assert.equal(review.visionChanged,true);
  const final=run(['vision','show']);
  assert.equal(final.progress.reached,1);
  assert.equal(final.progress.total,2);
  const confirmed=final.vision.criteria.find(x=>x.id==='ISC-1');
  assert.equal(confirmed.verificationSource.reviewId,review.review.reviewId);
  assert.equal(confirmed.verificationSource.arcId,a);
  assert.equal(final.vision.criteria.find(x=>x.id==='ISC-2').verification,undefined);
  assert.equal(final.vision.criteria.find(x=>x.id==='ISC-3').verification,undefined);
  assert.equal(final.vision.version,'vision-000003');
  assert.equal(hash(readFileSync(join(dir,'.arc-loop','vision','versions','vision-000001','vision.json'))),initialVisionHash);
  const afterReview=tree(dir);
  const repeat=run(['vision','review',a,'--payload',JSON.stringify(reviewRequest)]);
  assert.equal(repeat.idempotent,true);
  assert.equal(repeat.review.reviewId,review.review.reviewId);
  assert.equal(repeat.visionChanged,false);
  assert.deepEqual(tree(dir),afterReview);
  assert.deepEqual(run(['vision','compare',a]).reassessment.pendingCriterionIds,[]);
  const lineage=run(['vision','show','--isc','ISC-1']);
  assert.ok(lineage.contributions.some(c=>c.arcId===a && c.localCriterionId==='ISC-1'));
  assert.ok(lineage.contributions.some(c=>c.arcId===a && c.localCriterionId==='ISC-2'));
  assert.equal(run(['vision','show','vision-000001']).progress.reached,0);
  for(const [path,digest] of Object.entries(frozen)) assert.equal(tree(dir)[path],digest,'Frozen plan or intent mutated: '+path);
  for(const [path,digest] of Object.entries(failedSnapshot)) assert.equal(tree(dir)[path],digest,'Negative evidence mutated: '+path);
  // Deliberate external tampering in this disposable fixture. A valid result
  // digest cannot make an invented check reference into assessed evidence.
  const assessmentFile=join(dir,'.arc-loop','arcs',a,'assessments',assessment.decisionId,'arcAssessment.json');
  chmodSync(assessmentFile,0o600);
  writeFileSync(assessmentFile,JSON.stringify({...assessment,evidence:assessment.evidence.map((e,i)=>i===0?{...e,checkId:'check-9999'}:e)})+'\n');
  run(['arc','show',a],false);
  return {arc:keys(arc,['arcId','criteria','idealState','vision']),plan:keys(plan,['arcId','loopId','turnId','goal','hypothesis','falsifier','checks']),baselineRev,correctedRev,failed:stableReceipt(failed),incomplete:stableReceipt(incomplete),satisfied:stableReceipt(satisfied),choice:keys(choice,['decision','reason']),acceptedChoice:keys(acceptedChoice,['decision','reason']),verdict:assessment.verdict,linkedCriteria:assessment.evidence.map(e=>keys(e,['criterionId','arcId','loopId','turnId','runId','checkId'])),progress:final.progress,confirmedCondition:confirmed.id,untouchedCondition:final.vision.criteria.find(x=>x.id==='ISC-3').id,lineage:lineage.contributions.map(c=>keys(c,['arcId','localCriterionId','visionCriterionId'])).sort((x,y)=>x.localCriterionId.localeCompare(y.localCriterionId))};
}
test('real product Arc preserves pinned Vision after an independent condition changes',()=>{
  const left=exercise(reference,mkdtempSync(join(tmpdir(),'reference-arc-')));
  const right=exercise(candidate,mkdtempSync(join(tmpdir(),'blood-arc-')));
  assert.deepEqual(right,left);
});

