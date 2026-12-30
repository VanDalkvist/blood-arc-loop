import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, copyFileSync, chmodSync, readFileSync, writeFileSync, existsSync, symlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
const candidate=process.env.BLOOD_CLI;
const reference=process.env.REFERENCE_CLI;
assert.ok(candidate&&reference,'Set BLOOD_CLI and REFERENCE_CLI to exact candidate and pinned reference');
test('installed shipped catalog inherits exactly reference defaults, explicitly attaches all remaining packages and respects project authority',()=>{
  const root=mkdtempSync(join(tmpdir(),'native-installed-toolbox-'));
  const prefix=join(root,'prefix'),project=join(root,'project'),bin=join(prefix,'bin','arc-loop');
  mkdirSync(dirname(bin),{recursive:true});mkdirSync(project);
  copyFileSync(candidate,bin);chmodSync(bin,0o755);
  const shipped=join(dirname(reference),'..','..','node_modules','@arc-loop');
  const manifests=['release-evidence','isa-quality','effect-quality','experience-guide','harness-improvement','outcome-review'];
  const all=[];
  for(const name of manifests){
    const original=JSON.parse(readFileSync(join(shipped,name,'tools.json'),'utf8'));
    const pkg=join(prefix,'share','arc-loop','toolboxes','@arc-loop',name);mkdirSync(pkg,{recursive:true});
    writeFileSync(join(pkg,'package.json'),JSON.stringify({name:'@arc-loop/'+name,version:'1.0.0',exports:{'./arc-loop-tools':'./tools.json'}}));
    // A native ELF is sufficient for preflight; discovery must not invoke it.
    copyFileSync(candidate,join(pkg,'provider'));chmodSync(join(pkg,'provider'),0o755);
    const descriptors=original.tools.map(x=>({...x,entry:'./provider',...(x.measurement?{measurement:{...x.measurement,entry:'./provider'}}:{})}));
    writeFileSync(join(pkg,'tools.json'),JSON.stringify({...original,tools:descriptors}));
    all.push(...original.tools.map(x=>x.id));
  }
  function run(args,success=true){
    const r=spawnSync(bin,args,{cwd:project,encoding:'utf8'});
    if(!success){assert.notEqual(r.status,0,r.stdout);return r}
    assert.equal(r.status,0,r.stderr || r.stdout);return JSON.parse(r.stdout);
  }
  const config=join(project,'arc-loop.tools.json');
  const inherited=run(['tools','list']);
  assert.equal(inherited.length,5);assert.ok(inherited.every(x=>x.state==='active'&&!x.issue));
  assert.equal(existsSync(config),false);
  for(const name of manifests){
    assert.ok(run(['tools','preflight','@arc-loop/'+name]).tools.length>0);
    assert.equal(existsSync(config),false);
  }
  for(const name of manifests.slice(2)){run(['tools','add','@arc-loop/'+name]);}
  const installed=run(['tools','list']);assert.deepEqual(installed.map(x=>x.id).sort(),all.sort());
  assert.equal(installed.length,11);assert.ok(installed.every(x=>x.state==='active'&&!x.issue));
  run(['tools','disable','@arc-loop/effect-quality']);
  assert.equal(run(['tools','list']).find(x=>x.package==='@arc-loop/effect-quality').state,'disabled');
  run(['tools','enable','@arc-loop/effect-quality']);
  run(['tools','remove','@arc-loop/effect-quality']);
  const local=join(project,'.arc-loop','tools','@arc-loop');mkdirSync(local,{recursive:true});
  symlinkSync(join(prefix,'share','arc-loop','toolboxes','@arc-loop','effect-quality'),join(local,'effect-quality'));
  const prior=readFileSync(config);
  run(['tools','add','@arc-loop/effect-quality'],false);
  assert.deepEqual(readFileSync(config),prior);
  // An existing explicit empty registry is authoritative, even with full distribution.
  writeFileSync(config,JSON.stringify({schemaVersion:1,connections:[]}));
  assert.deepEqual(run(['tools','list']),[]);
});
