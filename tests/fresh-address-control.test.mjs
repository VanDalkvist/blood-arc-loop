import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,existsSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const ref=process.env.REFERENCE_CLI,native=process.env.BLOOD_CLI;
assert.ok(ref&&native);
const pred={goal:'Correct report',observation:'Missing field',hypothesis:'Expose field',alternative:'Keep report unchanged',intervention:'Correct report producer',falsifier:'Recipient rejects report',checks:['Recipient accepts report']};
const fail=[{id:'check-0001',outcome:'FAIL',observed:'field absent',evidence:'actual isolated fixture'}],pass=[{id:'check-0001',outcome:'PASS',observed:'field present',evidence:'actual isolated fixture correction'}];
function exercise(cli){const dir=mkdtempSync(join(tmpdir(),'address-boundary-'));
function invoke(args){const r=spawnSync(cli===ref?process.execPath:cli,cli===ref?[cli,...args,'--format','json']:args,{cwd:dir,encoding:'utf8'});return {status:r.status,diagnostic:r.stderr.trim().slice(0,200),value:r.status===0?JSON.parse(r.stdout):null}}
function ok(args){const x=invoke(args);assert.equal(x.status,0,x.diagnostic);return x.value}
function snapshot(){const root=join(dir,'.arc-loop');return Object.fromEntries(readdirSync(root,{recursive:true}).filter(p=>p.endsWith('.json')).sort().map(p=>[p,createHash('sha256').update(readFileSync(join(root,p))).digest('hex')]))}
try{
const create=['arc','create','--ideal','Correct report','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Correct report'}])];
const a=ok(create), beforeCreate=snapshot(), retry=ok(create), afterCreate=snapshot();
const plan=['arc','plan',a.arcId,'--question','How to correct report?','--prediction',JSON.stringify(pred)];
const p=ok(plan), beforePlan=snapshot(), pRetry=ok(plan), afterPlan=snapshot();
const revised=invoke(['arc','plan',a.arcId,'--question','How to correct report?','--prediction',JSON.stringify({...pred,falsifier:'Recipient reports a missing explicit field'})]);
const address=[a.arcId,p.loopId,p.turnId].join('/');
const assign=rev=>ok(['arc','assign',a.arcId,'--plan',address,'--target','Report','--revision',rev]);
const r1=assign('r1'),r2=assign('r2');
const observe=(r,f)=>ok(['arc','observe',a.arcId,'--address',r.address,'--facts',JSON.stringify(f)]);
observe(r1,fail);
const beforeAmbiguous=snapshot(), ambiguous=invoke(['arc','observe',a.arcId,'--facts',JSON.stringify(fail)]), afterAmbiguous=snapshot();
const result2=join(dir,'.arc-loop','arcs',a.arcId,'loops',p.loopId,'turns',p.turnId,'runs',r2.assignment.runId,'result.json');
const exists=existsSync(result2);
const r3=assign('r3');observe(r3,pass);
const mixed=invoke(['arc','assess',a.arcId,'--judgement',JSON.stringify({verdict:'reached',summary:'Prior failure and correction',evidence:[{criterionId:'ISC-1',address:r1.address,checkId:'check-0001'},{criterionId:'ISC-1',address:r3.address,checkId:'check-0001'}]})]);
const open=invoke(['arc','assess',a.arcId,'--judgement',JSON.stringify({verdict:'open',summary:'Need owner permission before work',evidence:[],ownerDecision:{question:'May I change the report?',reason:'Authority missing'}})]);
const show=invoke(['arc','show',a.arcId]);
return {createRetried:retry.arcId===a.arcId,createUnchanged:JSON.stringify(beforeCreate)===JSON.stringify(afterCreate),planRetried:pRetry.turnId===p.turnId,planUnchanged:JSON.stringify(beforePlan)===JSON.stringify(afterPlan),changedTurn:revised.value?.turnId??null,changedStatus:revised.status,ambiguousStatus:ambiguous.status,ambiguousUnchanged:JSON.stringify(beforeAmbiguous)===JSON.stringify(afterAmbiguous),wrongResult:exists,mixedStatus:mixed.status,mixedVerdict:mixed.value?.verdict??null,openStatus:open.status,openVerdict:open.value?.verdict??null,ownerQuestion:show.value?.orientation?.ownerDecision?.question??show.value?.position?.ownerDecision?.question??null};
}finally{rmSync(dir,{recursive:true,force:true})}}
test('stable Arc and Turn retries, addressed return, explicit owner authority',()=>{let left=exercise(ref),right=exercise(native);console.log(JSON.stringify({reference:left,blood:right}));assert.deepEqual(right,left);assert.equal(right.ambiguousStatus,2);assert.equal(right.wrongResult,false);assert.equal(right.ownerQuestion,'May I change the report?')});
