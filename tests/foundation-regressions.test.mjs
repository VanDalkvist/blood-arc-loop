import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,existsSync,readdirSync,readFileSync,writeFileSync,chmodSync,rmSync} from "node:fs";
import {spawnSync} from "node:child_process";import {join} from "node:path";import {tmpdir} from "node:os";
const ref=process.env.REFERENCE_CLI, candidate=process.env.BLOOD_CLI;
const c={id:'ISC-1',criterion:'A real capability',probe:{type:'test',check:'Observe',threshold:'Pass',tool:'native CLI'}};
const v={schemaVersion:1,version:'vision-000001',name:'Synthetic',phase:'explore',idealState:{l1:'a',l2:'b',l3:'c'},jobs:'Task',problem:'Problem',vision:'Vision',outOfScope:'None',language:'English',principles:'Observe',constraints:'Synthetic',criteria:[c],fog:[],milestone:{name:'First',criteria:['ISC-1'],context:'Initial'},testStrategyContext:'Actual',decisions:['Initial'],verificationContext:'Only evidence',references:'0.41.1'};
const prediction={goal:'Goal',observation:'Observed',hypothesis:'Hypothesis',alternative:'Alternative',intervention:'Intervention',falsifier:'Falsifier',checks:['Real result']};
assert.ok(ref&&candidate,'Reference and actual native CLI required');
test('native foundation admission, immutable history, and negative citations',()=>{
for(const cli of [ref,candidate]){
const dir=mkdtempSync(join(tmpdir(),'bloodgap-'));
function invoke(args){let r=spawnSync(cli===ref?process.execPath:cli,cli===ref?[cli,...args,'--format','json']:args,{cwd:dir,encoding:'utf8'});return {status:r.status,diagnostic:r.stderr.trim().slice(0,250),value:r.status===0?JSON.parse(r.stdout):null}}
function ok(args){let r=invoke(args);if(r.status!==0)throw Error(JSON.stringify(r));return r.value}
function paths(root=join(dir,'.arc-loop')){if(!existsSync(root))return [];return readdirSync(root,{recursive:true}).sort()}
function brief(r){return {status:r.status,diagnostic:r.diagnostic,verdict:r.value?.position?.verdict,progress:r.value?.progress}}
try{
let a=ok(['vision','record','--payload',JSON.stringify(v)]);
let confirmed=ok(['vision','change','--payload',JSON.stringify({base:{version:a.vision.version,sha256:a.sha256},reason:'Verified by test',operation:{kind:'confirm',id:'ISC-1',verification:'Explicit evidence'}})]);
let before=paths();let revoked={...confirmed.vision,version:'vision-000003',previous:{version:confirmed.vision.version,sha256:confirmed.sha256},criteria:[c],decisions:[...confirmed.vision.decisions,'revoke ISC-1: ']};let x=invoke(['vision','record','--payload',JSON.stringify(revoked)]);console.log(JSON.stringify({cli,probe:'blank revocation reason',...brief(x),added:paths().filter(p=>!before.includes(p))}));
assert.notEqual(x.status,0);assert.deepEqual(paths(),before);const valid=ok(['vision','change','--payload',JSON.stringify({base:{version:confirmed.vision.version,sha256:confirmed.sha256},reason:'New actual evidence invalidates the conclusion',operation:{kind:'revoke',id:'ISC-1'}})]);assert.equal(valid.progress.reached,0);
let arc=ok(['arc','create','--ideal','Actual capability','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Actual acceptance'}])]);
before=paths();x=invoke(['arc','plan',arc.arcId,'--question','Invalid blank check','--prediction',JSON.stringify({...prediction,checks:['']})]);console.log(JSON.stringify({cli,probe:'blank plan check',...brief(x),added:paths().filter(p=>!before.includes(p))}));
assert.notEqual(x.status,0);assert.deepEqual(paths(),before);
let p=ok(['arc','plan',arc.arcId,'--question','Valid question','--prediction',JSON.stringify(prediction)]);let r=ok(['arc','assign',arc.arcId,'--plan',[arc.arcId,p.loopId,p.turnId].join('/'),'--target','Test','--revision','revision-1']);ok(['arc','observe',arc.arcId,'--address',r.address,'--facts',JSON.stringify([{id:'check-0001',outcome:'PASS',observed:'Real test',evidence:'fixture'}])]);
let negative=ok(['arc','assign',arc.arcId,'--plan',[arc.arcId,p.loopId,p.turnId].join('/'),'--target','Test','--revision','revision-0']);ok(['arc','observe',arc.arcId,'--address',negative.address,'--facts',JSON.stringify([{id:'check-0001',outcome:'FAIL',observed:'Real negative control',evidence:'fixture negative'}])]);
let mixed=invoke(['arc','assess',arc.arcId,'--judgement',JSON.stringify({verdict:'reached',summary:'Correction passed; cite earlier negative separately',evidence:[{criterionId:'ISC-1',address:negative.address,checkId:'check-0001'},{criterionId:'ISC-1',address:r.address,checkId:'check-0001'}]})]);console.log(JSON.stringify({cli,probe:'complete positive with prior negative citation',status:mixed.status,diagnostic:mixed.diagnostic,verdict:mixed.value?.verdict,evidence:mixed.value?.evidence?.length}));assert.equal(mixed.status,0);assert.equal(mixed.value.verdict,'reached');assert.equal(mixed.value.evidence.length,2);
let assessment=ok(['arc','assess',arc.arcId,'--judgement',JSON.stringify({verdict:'reached',summary:'Tested',evidence:[{criterionId:'ISC-1',address:r.address,checkId:'check-0001'}]})]);
let file=join(dir,'.arc-loop','arcs',arc.arcId,'assessments',assessment.decisionId,'arcAssessment.json');let original=readFileSync(file,'utf8');chmodSync(file,0o600);
for(let [name,mut] of [['empty evidence',{evidence:[]}],['invalid schema',{schemaVersion:999}],['unknown verdict',{verdict:'invented'}],['empty summary',{summary:''}]]){
writeFileSync(file,JSON.stringify({...assessment,...mut})+'\n');x=invoke(['arc','show',arc.arcId]);console.log(JSON.stringify({cli,probe:name,...brief(x)}));assert.notEqual(x.status,0);}
writeFileSync(file,original)
}finally{rmSync(dir,{recursive:true,force:true})}
}

});
