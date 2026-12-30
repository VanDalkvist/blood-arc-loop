import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, symlinkSync, copyFileSync, chmodSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const cli=process.env.BLOOD_CLI;
assert.ok(cli,'Set BLOOD_CLI to the native candidate executable');
const hash=data=>createHash('sha256').update(data).digest('hex');
function run(cwd,args,success=true){
  const r=spawnSync(cli,args,{cwd,encoding:'utf8'});
  if(!success){assert.notEqual(r.status,0,r.stdout); return r}
  assert.equal(r.status,0,r.stderr || r.stdout);
  return JSON.parse(r.stdout);
}
const schema={type:'object',properties:{arc:{type:'string',pattern:'^arc-[0-9]{6}$'},moment:{type:'string'},target:{type:'string'},revision:{type:'string'},source:{type:'string'}},additionalProperties:false};
const base={role:'guide',execution:'inferential',purpose:'Read a native context',inputSchema:schema,entry:'./provider',export:'inspect',moments:['planning']};
const tools=[
  {...base,id:'sample-guide'},
  {...base,id:'sample-gate',role:'gate',execution:'computational',export:'inspect'},
  {...base,id:'source-sensor',role:'sensor',execution:'computational',export:'measure',inputSchema:{type:'object',properties:{target:{type:'string'},revision:{type:'string'},source:{type:'string'}},required:['target','revision','source'],additionalProperties:false},measurement:{contract:'source-measure',criterion:'Source is measured at the assigned revision.',entry:'./provider',input:'make-input',interpret:'interpret'}},
  {...base,id:'context-sensor',role:'sensor',execution:'inferential'}
];
const fixtureSource=`namespace fixture;
pub fn main()->u8 {
    provide {std.sys.Host} {
        try {
            let args=std.os.args()
            let op=args[0]
            let input=std.json.Value.parse(args[1])?
            let ctx=std.json.Value.parse(args[2])?
            let answer=if op=="make-input"{let source=if input.get_view("source") is .Some(v){v.as_str()??""}else{""};if source=="invalid-mapping"{"{}"}else{args[1].clone()}}
            else if op=="interpret"{
                let target=if input.get_view("target") is .Some(t){t.as_str()??""}else{""}
                let revision=if input.get_view("revision") is .Some(t){t.as_str()??""}else{""}
                let source=if input.get_view("source") is .Some(t){t.as_str()??""}else{""}
                let cover=if source=="bad"{"unrelated.txt"}else{target.clone()}
                let result=std.json.object()
                result.push("outcome",std.json.Value.Str{value:"PASS"})
                result.push("observed",std.json.Value.Str{value:"Native source observed."})
                let coverage=std.json.object()
                coverage.push("target",std.json.Value.Str{value:cover.clone()})
                coverage.push("revision",std.json.Value.Str{value:revision.clone()})
                result.push("coverage",coverage.finish())
                std.json.encode(result.finish())
            }else{
                std.sys.write_text("provider-called","yes")?
                if op=="measure"{let pid=std.sys.Process.pid();std.sys.write_text("handler-$pid","yes")?;std.sys.Clock.sleep(std.time.millis(100))}
                if op=="inspect"{args[2].clone()}else{args[1].clone()}
            }
            std.sys.Stdio.write_out(answer)?
            0u8
        } catch { _=>2u8 }
    }
}
`;
const packageSource='Package { name: "fixture", toolchain: "0.0.21", src: "src", entry: "fixture.main", deps: [] }';
function setup(){
  const root=mkdtempSync(join(tmpdir(),'blood-tools-fixture-'));
  const compiler=join(root,'build');mkdirSync(join(compiler,'src'),{recursive:true});
  writeFileSync(join(compiler,'package.blood'),packageSource);
  writeFileSync(join(compiler,'src/main.blood'),fixtureSource);
  const pkg=join(root,'.arc-loop/tools/fixture');mkdirSync(pkg,{recursive:true});
  const binary=join(pkg,'provider');
  const compiled=spawnSync('blood',['build','-o',binary],{cwd:compiler,encoding:'utf8'});
  assert.equal(compiled.status,0,compiled.stderr || compiled.stdout);
  writeFileSync(join(pkg,'package.json'),JSON.stringify({name:'fixture',version:'1.0.0',exports:{'./arc-loop-tools':'./tools.json'}}));
  writeFileSync(join(pkg,'tools.json'),JSON.stringify({$schema:'https://example.invalid/tools.schema.json',tools}));
  return {root,pkg,binary};
}
test('native preflight, owner lifecycle, input rejection, role-scoped snapshots and no execution at discovery',()=>{
  const {root,pkg,binary}=setup();
  let r=run(root,['tools','preflight','fixture']);assert.equal(r.tools.length,4);
  assert.equal(existsSync(join(root,'provider-called')),false);
  r=run(root,['tools','add','fixture']);assert.equal(r.length,4);
  r=run(root,['tools','list','--role','guide','--moment','planning']);assert.deepEqual(r.tools.map(x=>x.id),['sample-guide']);
  assert.equal(existsSync(join(root,'provider-called')),false);
  run(root,['tools','call','sample-guide','--payload','{"extra":true}'],false);
  assert.equal(existsSync(join(root,'provider-called')),false);
  run(root,['tools','disable','fixture','--tool','sample-guide']);
  run(root,['tools','call','sample-guide','--payload','{}'],false);
  assert.equal(existsSync(join(root,'provider-called')),false);
  run(root,['tools','enable','fixture','--tool','sample-guide']);
  const guide=run(root,['tools','call','sample-guide','--payload','{"moment":"planning"}']);
  assert.equal(guide.tool.role,'guide');assert.ok('lessons' in guide.result || 'lessonsReadError' in guide.result);assert.equal('arc' in guide.result,false);
  const gate=run(root,['tools','call','sample-gate','--payload','{}']);assert.equal(gate.tool.role,'gate');assert.equal('lessons' in gate.result,false);assert.equal('arc' in gate.result,false);
  const arc=run(root,['arc','create','--ideal','Read project scope','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Source is measured at the assigned revision.'}])]);
  const id=arc.arcId || arc.arc?.arcId;
  assert.ok(id);
  const sensor=run(root,['tools','call','context-sensor','--payload',JSON.stringify({arc:id})]);assert.equal(sensor.tool.role,'sensor');assert.equal(sensor.result.arc.arcId,id);assert.equal('lessons' in sensor.result,false);
  const old=readFileSync(join(root,'arc-loop.tools.json'));
  run(root,['tools','add','fixture'],false);assert.deepEqual(readFileSync(join(root,'arc-loop.tools.json')),old);
  run(root,['tools','archive','fixture','--tool','sample-guide','--reason','Replaced']);
  run(root,['tools','add','fixture','--tool','sample-guide'],false);
  const row=run(root,['tools','list']).find(x=>x.id==='sample-guide');assert.equal(row.state,'archived');
  // Valid same-bytes contract entry path rename preserves pure contract identity,
  // while package revision remains different and requires explicit repinning.
  const original=run(root,['tools','list']).find(x=>x.id==='source-sensor');
  copyFileSync(binary,join(pkg,'contract-copy'));chmodSync(join(pkg,'contract-copy'),0o755);
  const updated=tools.map(x=>x.id==='source-sensor'?{...x,measurement:{...x.measurement,entry:'./contract-copy'}}:x);
  writeFileSync(join(pkg,'tools.json'),JSON.stringify({tools:updated}));
  const prospective=run(root,['tools','preflight','fixture','--tool','source-sensor']).tools[0];
  assert.equal(prospective.measurement.fingerprint,original.measurement.fingerprint);
  assert.notEqual(prospective.revision,original.revision);
  run(root,['tools','call','source-sensor','--payload','{}'],false);
});
test('native invalid manifest and unsafe file path do not execute or mutate registry',()=>{
  const {root,pkg}=setup();
  writeFileSync(join(pkg,'tools.json'),JSON.stringify({tools:[{...base,id:'bad-guide',inputSchema:{type:'object',pattern:'['}}]}));
  run(root,['tools','add','fixture'],false);
  assert.equal(existsSync(join(root,'arc-loop.tools.json')),false);
  assert.equal(existsSync(join(root,'provider-called')),false);
  writeFileSync(join(pkg,'tools.json'),JSON.stringify({tools:[{...base,id:'bad-guide',entry:'./outside'}]}));
  symlinkSync('/bin/true',join(pkg,'outside'));
  run(root,['tools','add','fixture'],false);
  assert.equal(existsSync(join(root,'arc-loop.tools.json')),false);
  assert.equal(existsSync(join(root,'provider-called')),false);
});

test('native selected computational measurement persists actual response and refuses falsely matched coverage',()=>{
  const {root}=setup();
  const added=run(root,['tools','add','fixture','--tool','source-sensor'])[0];
  const arc=run(root,['arc','create','--ideal','Measure an assigned source','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Source is measured at the assigned revision.'}])]);
  const id=arc.arcId;
  const prediction={goal:'Measure source',observation:'An actual result identifies coverage',hypothesis:'Measure the selected source',alternative:'An unrelated result is not proof',intervention:'Invoke the selected sensor',falsifier:'Coverage identifies another target'};
  const plan=run(root,['arc','plan',id,'--sensor','fixture:source-sensor:'+added.measurement.fingerprint,'--question','Does actual coverage match?', '--prediction',JSON.stringify(prediction)]);
  const address=[id,plan.loopId,plan.turnId].join('/');
  writeFileSync(join(root,'invalid.txt'),'invalid-mapping');
  run(root,['arc','check',id,'--plan',address,'--target','invalid.txt'],false);
  assert.equal(existsSync(join(root,'provider-called')),false);
  const invalidRecords=join(root,'.arc-loop/arcs',id,'loops',plan.loopId,'turns',plan.turnId,'runs');
  for(const entry of readdirSync(invalidRecords)){
    const dir=join(invalidRecords,entry);
    assert.equal(existsSync(join(dir,'dispatch.json')),false);
    assert.equal(existsSync(join(dir,'response.json')),false);
  }
  writeFileSync(join(root,'source.txt'),'good');
  const first=run(root,['arc','check',id,'--question','Does actual coverage match?','--hypothesis','Measure the selected source','--target','source.txt']);
  assert.equal(first.result.status,'SATISFIED');
  assert.equal(first.observations.checks[0].outcome,'PASS');
  const measured=first.observations.checks[0].measurement;
  assert.equal(measured.target,'source.txt');
  assert.equal(measured.revision,hash('good'));
  assert.equal(measured.before,measured.after);
  assert.equal(measured.response.source,'good');
  const runAddress=address+'/'+first.assignment.runId;
  const records=join(root,'.arc-loop/arcs',id,'loops',plan.loopId,'turns',plan.turnId,'runs',first.assignment.runId);
  assert.ok(existsSync(join(records,'response.json')));
  const response=readFileSync(join(records,'response.json'));
  assert.deepEqual(run(root,['arc','check',id,'--address',runAddress]),first);
  assert.deepEqual(readFileSync(join(records,'response.json')),response);
  writeFileSync(join(root,'source.txt'),'bad');
  const second=run(root,['arc','check',id,'--plan',address,'--target','source.txt','--sample','wrong-coverage']);
  assert.equal(second.result.status,'INCOMPLETE');
  assert.equal(second.observations.checks[0].outcome,'INCONCLUSIVE');
  run(root,['tools','disable','fixture','--tool','source-sensor']);
  const historic=run(root,['arc','verify',id,'--address',runAddress]);
  assert.equal(historic.state,'CONTRACT_UNAVAILABLE');
  assert.deepEqual(historic.observations,first.observations);
  assert.deepEqual(readFileSync(join(records,'response.json')),response);
});

test('native and pinned reference tools agree on owner lifecycle and observed result, with distinct executable ABI',{skip:!process.env.REFERENCE_CLI},()=>{
  const {root}=setup();
  const refRoot=mkdtempSync(join(tmpdir(),'reference-tools-fixture-'));
  const pkg=join(refRoot,'node_modules','fixture');mkdirSync(pkg,{recursive:true});
  const common={id:'portable-guide',role:'guide',execution:'inferential',purpose:'Return an explicit signal',moments:['planning'],inputSchema:{type:'object',properties:{signal:{type:'string',minLength:1}},required:['signal'],additionalProperties:false},export:'inspect'};
  const nativePkg=join(root,'.arc-loop/tools/fixture');
  writeFileSync(join(nativePkg,'tools.json'),JSON.stringify({$schema:'https://example.invalid/tools.schema.json',tools:[{...common,entry:'./provider'}]}));
  writeFileSync(join(pkg,'package.json'),JSON.stringify({name:'fixture',version:'1.0.0',type:'module',exports:{'./arc-loop-tools':'./tools.json','./provider.mjs':'./provider.mjs'}}));
  writeFileSync(join(pkg,'tools.json'),JSON.stringify({$schema:'https://example.invalid/tools.schema.json',tools:[{...common,entry:'./provider.mjs'}]}));
  writeFileSync(join(pkg,'provider.mjs'),'export function inspect(input,context){return {settings:context.settings,projectDir:context.projectDir}}');
  const rr=(args,success=true)=>{
    const x=spawnSync(process.execPath,[process.env.REFERENCE_CLI,...args,'--format','json'],{cwd:refRoot,encoding:'utf8'});
    if(!success){assert.notEqual(x.status,0,x.stdout);return}
    assert.equal(x.status,0,x.stderr || x.stdout);return JSON.parse(x.stdout);
  };
  const n=run(root,['tools','add','fixture'])[0], r=rr(['tools','add','fixture'])[0];
  const view=x=>Object.fromEntries(['id','package','version','role','execution','purpose','inputSchema','moments','state'].map(key=>[key,x[key]]));
  assert.deepEqual(view(n),view(r));
  for (const [doRun,p] of [[run.bind(null,root),root],[rr,refRoot]]){
    doRun(['tools','call','portable-guide','--payload','{}'],false);
    doRun(['tools','disable','fixture']);
    doRun(['tools','call','portable-guide','--payload','{"signal":"observed"}'],false);
    doRun(['tools','enable','fixture']);
    const result=doRun(['tools','call','portable-guide','--payload','{"signal":"observed"}']);
    assert.equal(result.tool.role,'guide');assert.deepEqual(result.result.settings,{});assert.equal(result.result.projectDir,p);
    doRun(['tools','archive','fixture','--reason','Replaced']);
    doRun(['tools','add','fixture'],false);
  }
});

test('native preflight accepts all pinned shipped provider input schemas without invocation',{skip:!process.env.REFERENCE_CLI},()=>{
  const {root,binary}=setup();
  const shippedRoot=join(dirname(process.env.REFERENCE_CLI),'..','..','node_modules','@arc-loop');
  const manifests=readdirSync(shippedRoot).filter(name=>existsSync(join(shippedRoot,name,'tools.json')));
  assert.equal(manifests.length,6);
  let count=0;
  for(const name of manifests){
    const original=JSON.parse(readFileSync(join(shippedRoot,name,'tools.json'),'utf8'));
    const pkg=join(root,'.arc-loop/tools','@arc-loop',name);mkdirSync(pkg,{recursive:true});
    writeFileSync(join(pkg,'package.json'),JSON.stringify({name:'@arc-loop/'+name,version:'1.0.0',exports:{'./arc-loop-tools':'./tools.json'}}));
    copyFileSync(binary,join(pkg,'provider'));chmodSync(join(pkg,'provider'),0o755);
    const descriptors=original.tools.map(x=>({...x,entry:'./provider',...(x.measurement?{measurement:{...x.measurement,entry:'./provider'}}:{})}));
    writeFileSync(join(pkg,'tools.json'),JSON.stringify({...original,tools:descriptors}));
    const result=run(root,['tools','preflight','@arc-loop/'+name]).tools;
    assert.equal(result.length,original.tools.length,name);
    for(const x of original.tools){const read=result.find(y=>y.id===x.id);assert.ok(read);assert.deepEqual(read.inputSchema,x.inputSchema);assert.equal(read.role,x.role);assert.equal(read.execution,x.execution)}
    count+=result.length;
  }
  assert.equal(count,11);
  assert.equal(existsSync(join(root,'provider-called')),false);
});

test('concurrent identical native check requests admit exactly one handler and one immutable Run',async()=>{
  for(let trial=0;trial<5;trial++){
    const {root}=setup();
    const added=run(root,['tools','add','fixture','--tool','source-sensor'])[0];
    const id=run(root,['arc','create','--ideal','Measure an assigned source','--criteria',JSON.stringify([{id:'ISC-1',criterion:'Source is measured at the assigned revision.'}])]).arcId;
    const prediction={goal:'Measure source',observation:'An actual result identifies coverage',hypothesis:'Measure the selected source',alternative:'An unrelated result is not proof',intervention:'Invoke the selected sensor',falsifier:'Coverage identifies another target'};
    const plan=run(root,['arc','plan',id,'--sensor','fixture:source-sensor:'+added.measurement.fingerprint,'--question','Does actual coverage match?', '--prediction',JSON.stringify(prediction)]);
    const address=[id,plan.loopId,plan.turnId].join('/');
    writeFileSync(join(root,'source.txt'),'good');
    const requests=await Promise.all(Array.from({length:20},()=>new Promise((resolve,reject)=>{
      const child=spawn(cli,['arc','check',id,'--plan',address,'--target','source.txt'],{cwd:root,stdio:'ignore'});
      child.on('error',reject);child.on('close',code=>resolve(code));
    })));
    assert.ok(requests.some(code=>code===0),'No request returned successful measurement');
    assert.equal(readdirSync(root).filter(x=>x.startsWith('handler-')).length,1,'Duplicate actual handler');
    const runs=join(root,'.arc-loop/arcs',id,'loops',plan.loopId,'turns',plan.turnId,'runs');
    assert.deepEqual(readdirSync(runs),['run-000001']);
    const dir=join(runs,'run-000001');
    const before=['assignment.json','dispatch.json','response.json','observations.json','result.json'].map(f=>hash(readFileSync(join(dir,f))));
    const replay=run(root,['arc','check',id,'--address',address+'/run-000001']);
    assert.equal(replay.result.status,'SATISFIED');
    assert.equal(readdirSync(root).filter(x=>x.startsWith('handler-')).length,1,'Addressed replay invoked handler again');
    assert.deepEqual(['assignment.json','dispatch.json','response.json','observations.json','result.json'].map(f=>hash(readFileSync(join(dir,f)))),before);
    console.log(JSON.stringify({trial,requests:20,handlers:1,runs:1,unchanged:true}));
  }
});
