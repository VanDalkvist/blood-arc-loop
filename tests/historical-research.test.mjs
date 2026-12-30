import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,mkdirSync,cpSync,readdirSync,chmodSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const candidate=process.env.BLOOD_CLI,reference=process.env.REFERENCE_CLI,source=process.env.REFERENCE_REPO;
assert.ok(candidate&&reference&&source,'Set exact native candidate, pinned reference CLI and pinned reference checkout');
function call(cli,root,args,valid=true){
 const p=spawnSync(cli===reference?process.execPath:cli,cli===reference?[cli,...args,'--format','json']:args,{cwd:root,encoding:'utf8'});
 if(!valid){assert.notEqual(p.status,0,p.stdout);return}
 assert.equal(p.status,0,p.stderr||p.stdout);return JSON.parse(p.stdout)
}
function snapshot(root){return Object.fromEntries(readdirSync(root,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>{const f=join(x.parentPath??x.path,x.name);return [f,createHash('sha256').update(readFileSync(f)).digest('hex')]}))}
function legacyFixture(){
 const root=mkdtempSync(join(tmpdir(),'blood-history-real-'));
 mkdirSync(join(root,'.arc-loop'),{recursive:true});
 cpSync(join(source,'.arc-loop','vision'),join(root,'.arc-loop','vision'),{recursive:true});
 cpSync(join(source,'.arc-loop','memory'),join(root,'.arc-loop','memory'),{recursive:true});
 for(const a of ['arc-000001','arc-000002','arc-000007'])cpSync(join(source,'.arc-loop','arcs',a),join(root,'.arc-loop','arcs',a),{recursive:true});
 return root
}
test('reads actual current reference historical Arc records without rewriting their sealed promise or separately recorded criteria',()=>{
 const head=spawnSync('git',['rev-parse','HEAD'],{cwd:source,encoding:'utf8'});assert.equal(head.status,0);assert.equal(head.stdout.trim(),'946bac9f505ee7c0d9f06c649d82a656cc9e19dd');
 const root=legacyFixture(), before=snapshot(root);
 for(const a of ['arc-000001','arc-000002','arc-000007']){
  const expected=call(reference,root,['arc','show',a]),actual=call(candidate,root,['arc','show',a]);
  assert.deepEqual(actual.criteria,expected.criteria);assert.deepEqual(actual.criteriaOrigin,expected.criteriaOrigin);assert.equal(actual.position.verdict,expected.position.verdict);assert.equal(actual.idealState,expected.idealState);
  const runsR=call(reference,root,['history','runs','--arcs',a]),runsB=call(candidate,root,['history','runs','--arcs',a]);assert.equal(runsB.counts.runs,runsR.counts.runs);assert.equal(runsB.integrity.status,runsR.integrity.status);
 }
 assert.deepEqual(snapshot(root),before);
 const id='arc-000001',criteriaPath=join(root,'.arc-loop','arcs',id,'arcCriteria.json'),record=JSON.parse(readFileSync(criteriaPath));
 chmodSync(criteriaPath,0o600);record.criteria.planSha256='0'.repeat(64);writeFileSync(criteriaPath,JSON.stringify(record)+'\n');
 call(reference,root,['arc','show',id],false);call(candidate,root,['arc','show',id],false);
});
test('research pointers resolve metadata only and distinguish invalid, missing, and unconfirmed need',()=>{
 const root=mkdtempSync(join(tmpdir(),'blood-research-pointer-'));
 const v={schemaVersion:1,version:'vision-000001',name:'Research Fixture',phase:'explore',idealState:{l1:'Inspect references',l2:'Review provenance',l3:'Make informed decisions'},jobs:'Understand source context',problem:'Pointers are lost',vision:'Preserve pointers',outOfScope:'External disclosure',language:'English',principles:'A reference is not proof',constraints:'Synthetic data',criteria:[{id:'ISC-1',criterion:'A research reference is visible',probe:{type:'test',check:'Inspect pointer',threshold:'Reference appears',tool:'Read-only projection'}}],fog:['Which source?'],milestone:{name:'Visible pointer',criteria:['ISC-1'],context:'Research'},testStrategyContext:'Inspect metadata only',decisions:['A reference is not a confirmation'],verificationContext:'No confirmation',references:'Arc Loop 0.41.1'};
 call(reference,root,['vision','record','--payload',JSON.stringify(v)]);
 const a=call(reference,root,['arc','create','--ideal','The pointer is visible','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Pointer is presented'}])]).arcId;
 call(reference,root,['memory','add','--payload',JSON.stringify({schemaVersion:3,lessonId:'lesson-000001',statement:'A reference is not an applied lesson.',appliesWhen:'A pointer is listed.',reconsiderWhen:'Independent evidence arrives.',source:{kind:'reference',ref:'synthetic:research'}})]);
 mkdirSync(join(root,'docs'));writeFileSync(join(root,'docs','research.md'),'This synthetic document must not be copied into the projection.');
 const config=join(root,'arc-loop.research.json');
 writeFileSync(config,JSON.stringify({schemaVersion:1,arcs:{[a]:[{title:'Relevant research',path:'docs/research.md'},{title:'Missing file',path:'docs/missing.md'},{title:'Unsafe pointer',path:'../outside.md'},{title:'Prior design',decision:'vision-000001/decisions/0',need:'ISC-1'},{title:'Memory pointer',lesson:'lesson-000001'}]}}));
 const before=snapshot(root),r=call(reference,root,['arc','show',a]).research,b=call(candidate,root,['arc','show',a]).research;
 assert.equal(b.status,r.status);assert.deepEqual(b.items.map(x=>[x.title,x.kind,x.status,x.code??null]),r.items.map(x=>[x.title,x.kind,x.status,x.code??null]));
 assert.equal(b.items[3].need.status,'unconfirmed');assert.equal(b.items[3].decision.text,r.items[3].decision.text);assert.equal(b.items[4].lesson.statement,r.items[4].lesson.statement);
 assert.ok(!JSON.stringify(b).includes('This synthetic document must not be copied'));
 assert.deepEqual(snapshot(root),before);
 writeFileSync(config,JSON.stringify({schemaVersion:1,arcs:{wrong:[{title:'Bad key',path:'docs/research.md'}]}}));
 assert.equal(call(candidate,root,['arc','show',a]).research.code,'INVALID_PROJECT_RESEARCH_FILE');
});
test('historical promise without a criterion record stays unrecorded',()=>{
 const root=mkdtempSync(join(tmpdir(),'blood-history-unrecorded-'));
 const id='arc-000001',dir=join(root,'.arc-loop','arcs',id);
 mkdirSync(dir,{recursive:true});
 cpSync(join(source,'.arc-loop','arcs',id,'arc.json'),join(dir,'arc.json'));
 const before=snapshot(root);
 const expected=call(reference,root,['arc','show',id]),actual=call(candidate,root,['arc','show',id]);
 assert.deepEqual(expected.criteria,[]);assert.equal(expected.criteriaOrigin.kind,'not-recorded');
 assert.deepEqual(actual.criteria,expected.criteria);assert.deepEqual(actual.criteriaOrigin,expected.criteriaOrigin);
 assert.deepEqual(snapshot(root),before);
});
test('historical case uses the immutable selected Git revision even after workspace criterion corruption',()=>{
 const root=legacyFixture(),git=(args)=>{const p=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(p.status,0,p.stderr);return p.stdout.trim()};
 git(['init','-q']);git(['add','.arc-loop']);git(['-c','user.name=Synthetic','-c','user.email=synthetic@example.test','commit','-qm','Historical source fixture']);
 const revision=git(['rev-parse','HEAD']),id='arc-000002',frozen=call(reference,root,['arc','show',id]),criteriaPath=join(root,'.arc-loop','arcs',id,'arcCriteria.json');
 const record=JSON.parse(readFileSync(criteriaPath));record.criteria.items=[];chmodSync(criteriaPath,0o600);writeFileSync(criteriaPath,JSON.stringify(record)+'\n');
 const before=snapshot(root);
 const args=['history','case',id,'--revision',revision],expected=call(reference,root,args),actual=call(candidate,root,args);
 assert.deepEqual(actual.arc.criteria,frozen.criteria);assert.equal(actual.arc.idealState,expected.arc.idealState);
 assert.equal(expected.integrity.status,'ok');assert.equal((actual.integrity??actual.runs.integrity).status,'ok');
 assert.deepEqual(snapshot(root),before);
});

test('native readback refuses malformed persisted Run decision and preserves exact historical bytes',()=>{
 const root=legacyFixture(),id='arc-000001';
 const path=join(root,'.arc-loop','arcs',id,'loops','loop-000001','turns','turn-000001','runs','run-000001','decisions','decision-000001','decision.json');
 const bytes=readFileSync(path),record=JSON.parse(bytes);
 const before=snapshot(root);
 for(const cli of [reference,candidate])call(cli,root,['arc','show',id]);
 assert.deepEqual(snapshot(root),before);
 for(const patch of [{decisionId:'decision-000099'},{runId:'run-000099'},{schemaVersion:999},{decision:''},{reason:''},{resultSha256:'0'.repeat(64)}]){
  writeFileSync(path,JSON.stringify({...record,...patch})+'\n');
  const mutated=snapshot(root);
  for(const cli of [reference,candidate])call(cli,root,['arc','show',id],false);
  assert.deepEqual(snapshot(root),mutated);
 }
 writeFileSync(path,bytes);
 assert.deepEqual(snapshot(root),before);
 for(const cli of [reference,candidate])call(cli,root,['arc','show',id]);
});
