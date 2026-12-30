import assert from 'node:assert/strict';
import { mkdtempSync,mkdirSync,readFileSync,writeFileSync,existsSync,cpSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { runToolboxCases } from './toolbox-cases.mjs';
const prefix=resolve(process.argv[2]??'');
const bin=join(prefix,'bin','arc-loop');
const names=['release-evidence','isa-quality','effect-quality','outcome-review','experience-guide','harness-improvement'];
const inventory={toolboxes:names.map(name=>{const p=join(prefix,'share','arc-loop','toolboxes','@arc-loop',name);return {package:JSON.parse(readFileSync(join(p,'package.json'))).name,tools:JSON.parse(readFileSync(join(p,'tools.json'))).tools.map(descriptor=>({descriptor}))};})};
const fixture=mkdtempSync(join(tmpdir(),'arc7-installed-')),cwd=join(fixture,'project'),home=join(fixture,'home');mkdirSync(cwd);mkdirSync(home);
const receipts=[];
const env={...process.env,HOME:home,CODEX_HOME:join(home,'.codex'),XDG_CONFIG_HOME:join(home,'.config')};
function native(args,input){const r=spawnSync(bin,args,{cwd,env,input,encoding:'utf8',timeout:110000,maxBuffer:16000000});if(r.error)throw r.error;return r;}
function json(...args){const r=native([...args,'--json']);assert.equal(r.status,0,r.stderr+' '+r.stdout);return JSON.parse(r.stdout);}
function receipt(name,details){receipts.push({name,details});console.log(JSON.stringify(receipts.at(-1)));}
try {
 const list=json('tools','list');assert.equal(list.length,5);assert.ok(list.every(r=>r.state==='active'&&!r.issue));assert.ok(!existsSync(join(cwd,'arc-loop.tools.json')));receipt('Fresh first-party defaults without registry mutation',list.map(r=>r.id));
 for(const name of names){const packageName='@arc-loop/'+name;const view=json('tools','list');const active=view.filter(r=>r.package===packageName);if(!active.length)json('tools','add',packageName);}
 const all=json('tools','list');assert.equal(all.length,11);assert.ok(all.every(r=>r.state==='active'&&!r.issue));receipt('Six installed packages eleven selected tools',all.map(r=>({id:r.id,role:r.role,execution:r.execution})));
 const doctor=json('mcp','doctor');assert.equal(doctor.tools,35);receipt('Actual native stdio MCP doctor',doctor);
 const missing=json('tools','call','effect-file-diagnostics','--payload',JSON.stringify({file:'src/missing.ts'}));assert.equal(missing.result.status,'unavailable');assert.equal(missing.result.reason,'file-not-found');assert.ok(!('versions'in missing.result));receipt('Missing Effect source cannot be clean',missing.result);
 const effectRow=all.find(r=>r.id==='effect-file-diagnostics');const arc=json('arc','create','--ideal','Measure one actual file','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Effect diagnostics are observed'}]));const prediction={goal:'Measure file',observation:'Official diagnostics dependency not installed',hypothesis:'Selected check yields evidence',alternative:'Checker unavailable',intervention:'Invoke exact selected sensor',falsifier:'No confirmed observation'};const plan=json('arc','plan',arc.arcId,'--sensor','@arc-loop/effect-quality:effect-file-diagnostics:'+effectRow.measurement.fingerprint,'--question','Is the assigned file checked?','--prediction',JSON.stringify(prediction));const planAddress=[arc.arcId,plan.loopId,plan.turnId].join('/');assert.notEqual(native(['arc','check',arc.arcId,'--plan',planAddress,'--target','missing.ts','--json']).status,0);writeFileSync(join(cwd,'source.ts'),'export const x = 1\n');const localCheck=json('arc','check',arc.arcId,'--plan',planAddress,'--target','source.ts');assert.equal(localCheck.observations.checks[0].outcome,'INCONCLUSIVE');assert.equal(localCheck.result.status,'INCOMPLETE');assert.equal(localCheck.observations.checks[0].measurement.response.reason,'project-package-unavailable');receipt('Actual selected Effect measurement unavailable remains incomplete',localCheck);
 const installedSdk=join(prefix,'share','arc-loop','sdk');assert.ok(existsSync(join(installedSdk,'manifest-v1.schema.json')));const provider=join(cwd,'.arc-loop','tools','example-guide');mkdirSync(provider,{recursive:true});cpSync(join(installedSdk,'example'),provider,{recursive:true});
 const build=spawnSync('blood',['build','--release','-o','provider'],{cwd:provider,env,encoding:'utf8',timeout:110000});assert.equal(build.status,0,build.stderr+' '+build.stdout);
 const before=json('tools','preflight','example-guide');assert.equal(before.tools[0].id,'example-guide');assert.equal(json('tools','list').length,11);json('tools','add','example-guide');const example=json('tools','call','example-guide','--payload',JSON.stringify({task:'Show a report'}));assert.equal(example.result.scope,'advice-only');assert.equal(example.result.task,'Show a report');receipt('Standalone installed SDK source compiled/preflight/attached/native call',example.result);
 const git=(...args)=>{const r=spawnSync('git',args,{cwd,env,encoding:'utf8'});assert.equal(r.status,0,r.stderr);};git('init','-q','--initial-branch=main');git('remote','add','origin','https://github.com/VanDalkvist/arc-loop.git');
 const payload={version:'0.41.1',expectedCommit:'946bac9f505ee7c0d9f06c649d82a656cc9e19dd'};
 const obs=json('tools','call','git-release-observation','--payload',JSON.stringify(payload));assert.equal(obs.result.status,'observed',JSON.stringify(obs));assert.equal(obs.result.snapshot.ancestorOfFetchedMain,true);assert.equal(obs.result.release.commit,payload.expectedCommit);receipt('Actual installed CLI public release Sensor',obs.result);
 const rpc=[{jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'installed-acceptance',version:'1'}}},{jsonrpc:'2.0',method:'notifications/initialized'},{jsonrpc:'2.0',id:2,method:'tools/call',params:{name:'tools_call_git-release-claim',arguments:{payload}}}];
 const gate=native(['--mcp'],rpc.map(x=>JSON.stringify(x)).join('\n')+'\n');assert.equal(gate.status,0,gate.stderr);const g=JSON.parse(gate.stdout.trim().split('\n').at(-1));assert.equal(g.result.isError,false,JSON.stringify(g));const claim=JSON.parse(g.result.content[0].text);assert.equal(claim.result.verdict,'eligible',JSON.stringify(claim));assert.equal(claim.result.receipt.release.commit,payload.expectedCommit);receipt('Actual installed MCP fresh public release Gate',claim.result);
 const cases=await runToolboxCases(bin,inventory);receipt('Existing black-box toolbox case driver',cases);
 console.log(JSON.stringify({passed:receipts.length}));
}finally{rmSync(fixture,{recursive:true,force:true});}
