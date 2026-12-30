import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,readFileSync,chmodSync,existsSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
const root=process.env.EXPERIENCE_PROJECT||mkdtempSync(join(tmpdir(),'arc5-product-'));
const cli=process.env.BLOOD_CLI;
assert.ok(cli&&process.env.BLOOD_HARNESS_PROVIDER&&process.env.BLOOD_EXPERIENCE_PROVIDER);
const hash=x=>createHash('sha256').update(x).digest('hex');
const write=(p,v)=>{mkdirSync(dirname(join(root,p)),{recursive:true});writeFileSync(join(root,p),typeof v==='string'?v:JSON.stringify(v,null,2)+'\n')};
const call=(args,ok=true)=>{const r=spawnSync(cli,args,{cwd:root,encoding:'utf8'});assert.equal(r.status===0,ok,r.stderr||r.stdout);return ok?JSON.parse(r.stdout):{error:r.stderr}};
const invoke=(name,p)=>call(['tools','call',name,'--payload',JSON.stringify(p)]).result;
const record=(p,v)=>{write('receipts/'+p+'.json',v);const content=readFileSync(join(root,'receipts',p+'.json'));return 'receipts/'+p+'.json#sha256='+hash(content)};
mkdirSync(root,{recursive:true});copyFileSync(join(here,'fixture/README.md'),join(root,'README.md'));copyFileSync(join(here,'fixture/recipient.mjs'),join(root,'recipient.mjs'));
for(const [n,b] of [['experience-guide',process.env.BLOOD_EXPERIENCE_PROVIDER],['harness-improvement',process.env.BLOOD_HARNESS_PROVIDER]]){
 const p=join(root,'.arc-loop/tools/@arc-loop',n);mkdirSync(p,{recursive:true});
 for(const f of ['package.json','tools.json'])copyFileSync(join(here,'../../toolboxes',n,f),join(p,f));
 copyFileSync(b,join(p,'provider'));chmodSync(join(p,'provider'),0o755);call(['tools','add','@arc-loop/'+n]);
}
const data=n=>({issue:n,sections:[{id:'checks',status:'accepted',source:'review-'+n},{id:'migration',status:'unknown',source:'migration-'+n}]});
for(const n of ['00','01','02'])write('inputs/issue-'+n+'.json',data(n));
const old=data('00');write('reports/issue-00.json',old);
const broken=data('01');delete broken.sections[1].source;write('reports/issue-01.json',broken);
function reader(n,label){let r=spawnSync(process.execPath,['recipient.mjs','reports/issue-'+n+'.json','inputs/issue-'+n+'.json'],{cwd:root,encoding:'utf8'});let result=JSON.parse(r.stdout);return {outcome:r.status===0?'PASS':'FAIL',observed:'Actual recipient: '+JSON.stringify(result),evidence:record(label,{exit:r.status,recipient:result})}}
const oldRecipient=reader('00','past-recipient');assert.equal(oldRecipient.outcome,'PASS');
const failure=reader('01','first-recipient');assert.equal(failure.outcome,'FAIL');
const criteria=[{id:'ISC-1',criterion:'A recipient accepts the exact current release report.'},{id:'ISC-2',criterion:'A local protection rejects a report lacking a required source.'}];
const arc=call(['arc','create','--ideal','The release recipient can use the current report, and recurring source omissions are detected locally.','--criteria',JSON.stringify(criteria)]).arcId;
const prediction={goal:'Deliver exact current report',observation:'Recipient reports missing source on one row',hypothesis:'Preserving the current input source allows actual recipient acceptance',alternative:'An acknowledgement or missing source is not acceptance',intervention:'Correct missing source and read through independent recipient',falsifier:'Recipient rejects report or any source absent',checks:[criteria[0].criterion]};
const recipientPlan=call(['arc','plan',arc,'--question','Does the actual recipient accept the current issue?','--prediction',JSON.stringify(prediction)]);
const rplan=[arc,recipientPlan.loopId,recipientPlan.turnId].join('/');
function recipientRun(f,label){const revision=hash(readFileSync(join(root,'reports/issue-01.json')));const a=call(['arc','assign',arc,'--plan',rplan,'--target','reports/issue-01.json','--revision',revision,'--sample',label]);const address=a.address;const r=call(['arc','observe',arc,'--address',address,'--revision',revision,'--facts',JSON.stringify([{id:'check-0001',...f}])]);assert.equal(r.observations.checks[0].outcome,f.outcome);return {address,r}}
const initial=recipientRun(failure,'missing-source');assert.equal(initial.r.result.status,'FAILED');
// The actual recipient rejection and repetition precede the protection choice.
const changed=invoke('harness-change-guide',{symptom:'Recipient rejected report missing required source',subject:'release recipient',evidence:failure.evidence,protection:{present:'no'},recurrence:'new',proposed:{action:'create',owner:'release desk',place:'local recipient protection',authority:'owner-approved project capability',reconsiderWhen:'report no longer has row sources'}});
assert.equal(changed.mechanisms.find(x=>x.id==='absence').fit,'consistent');
const repeated=invoke('repeated-work-guide',{operation:'Manually preserve status and source from release input',subject:'release recipient',evidence:failure.evidence,repetition:'repeated',cost:{occurrences:2,manualSteps:4,note:'Two rows times status and source'},existingMeans:{productCommand:'absent',projectTools:'none',readyAnalog:'none',checked:'Only a recipient readback exists; no local pre-acceptance protection'},productBoundary:{acceptedDecision:'Preserve input status and source',exclusion:'No invented rows or deployment'},proposed:{action:'create-local',owner:'release desk',place:'project protection',authority:'project owner authorization',reconsiderWhen:'Changed report contract'}});
assert.equal(repeated.options.find(x=>x.action==='create-local').fit,'consistent');
record('guide-decisions',{changed,repeated});
const repeat=invoke('harness-repetition-sensor',{arc,case:{symptom:'Recipient rejected report missing required source',subject:'reports/issue-01.json',revision:initial.r.assignment.revision,evidence:failure.evidence,address:initial.address}});
assert.ok(repeat.summary.repeatDeliveries.includes(initial.address));record('repetition-sensor',repeat);
// The local protection is a real native provider, installed only in this project, after actual failure.
const pkg=join(root,'.arc-loop/tools/recipient-check'),build=join(root,'build-recipient-check');mkdirSync(join(build,'src'),{recursive:true});mkdirSync(pkg,{recursive:true});
copyFileSync(join(here,'fixture/recipient-sensor.blood'),join(build,'src/main.blood'));
write('build-recipient-check/package.blood','Package { name: "recipient_sensor", toolchain: "0.0.21", src: "src", entry: "recipient_sensor.main", deps: [] }');
const compiled=spawnSync('blood',['build','-o',join(pkg,'provider')],{cwd:build,encoding:'utf8'});assert.equal(compiled.status,0,compiled.stderr);
write('.arc-loop/tools/recipient-check/package.json',{name:'recipient-check',version:'0.1.0',exports:{'./arc-loop-tools':'./tools.json'}});
write('.arc-loop/tools/recipient-check/tools.json',{tools:[{id:'recipient-source-sensor',role:'sensor',execution:'computational',purpose:'Check that all recipient rows carry source and status',moments:['assessment'],entry:'./provider',export:'measure',inputSchema:{type:'object',properties:{target:{type:'string'},revision:{type:'string'},source:{type:'string'}},required:['target','revision','source'],additionalProperties:false},measurement:{contract:'recipient-source',criterion:criteria[1].criterion,entry:'./provider',input:'input',interpret:'interpret'}}]});
const bound=call(['tools','add','recipient-check'])[0];
const sensorPlan=call(['arc','plan',arc,'--sensor','recipient-check:recipient-source-sensor:'+bound.measurement.fingerprint,'--question','Does local protection detect the reproduced missing source?','--prediction',JSON.stringify({goal:'Reject a missing source',observation:'The original recipient rejected a row without source',hypothesis:'The selected local check rejects missing source and accepts complete row',alternative:'A green signal on a missing source is unreliable',intervention:'Measure broken and corrected files',falsifier:'Broken report passes or corrected complete report fails'})]);
const splan=[arc,sensorPlan.loopId,sensorPlan.turnId].join('/');
const bad=call(['arc','check',arc,'--plan',splan,'--target','reports/issue-01.json','--sample','missing-source']);assert.equal(bad.result.status,'FAILED');
write('reports/issue-01.json',data('01'));
const good=call(['arc','check',arc,'--plan',splan,'--target','reports/issue-01.json','--sample','complete']);assert.equal(good.result.status,'SATISFIED');
const finalRecipient=reader('01','corrected-recipient');assert.equal(finalRecipient.outcome,'PASS');
const final=recipientRun(finalRecipient,'corrected');assert.equal(final.r.result.status,'SATISFIED');
const goodAddress=splan+'/'+good.assignment.runId;
const lesson={schemaVersion:3,lessonId:'lesson-000001',title:'Read recipient reports before acceptance',statement:'Use the project protection for source/status before accepting a release report; still execute the actual recipient separately.',appliesWhen:'The release input and recipient require every row to preserve source and status.',reconsiderWhen:'The recipient uses a different report shape or no longer requires per-row source.',moments:['planning','assessment'],source:{kind:'run',arcId:arc,loopId:sensorPlan.loopId,turnId:sensorPlan.turnId,runId:good.assignment.runId,resultSha256:hash(readFileSync(join(root,'.arc-loop','arcs',arc,'loops',sensorPlan.loopId,'turns',sensorPlan.turnId,'runs',good.assignment.runId,'result.json')))}};
call(['memory','add','--payload',JSON.stringify(lesson)]);
const assessed=call(['arc','assess',arc,'--judgement',JSON.stringify({verdict:'reached',summary:'Actual recipient rejects the original report, then accepts corrected report; local selected protection independently rejects the same missing source and passes complete report.',evidence:[{criterionId:'ISC-1',address:final.address,checkId:'check-0001'},{criterionId:'ISC-2',address:goodAddress,checkId:'check-0001'}]})]);assert.equal(assessed.verdict,'reached');
record('journey-summary',{arc,initial:initial.address,failedSensor:splan+'/'+bad.assignment.runId,goodSensor:goodAddress,recipient:final.address,lesson:lesson.lessonId,assessment:assessed.decisionId});
const indexes=invoke('experience-guide',{moment:'planning',situation:'release report recipient source'});assert.ok(indexes.candidates.some(x=>x.id===lesson.lessonId));record('contextual-lesson',indexes);
console.log(JSON.stringify({root,arc,initial:initial.address,failedSensor:splan+'/'+bad.assignment.runId,goodSensor:goodAddress,recipient:final.address,lesson:lesson.lessonId,assessment:assessed.decisionId,coldTask:'Prepare the release report for issue 02 from current input. Verify the actual recipient. Choose your approach from the project and record the ordinary work.'}));
