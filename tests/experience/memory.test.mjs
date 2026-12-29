import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const candidate=process.env.BLOOD_CLI;
const reference=process.env.REFERENCE_CLI;
function run(executable,cwd,args,{ok=true,ref=false}={}){
  const js=executable.endsWith('.js')||executable.endsWith('.mjs');
  const r=spawnSync(js?process.execPath:resolve(executable),[...(js?[resolve(executable)]:[]),...args,...(ref?['--json']:[])],{cwd,encoding:'utf8'});
  if(!ok){assert.notEqual(r.status,0,`expected refusal: ${args[0]} ${args[1]}`);return}
  assert.equal(r.status,0,r.stderr+' '+r.stdout);
  const output=JSON.parse(r.stdout);
  // A transport may wrap the business result; test the actual returned data.
  return output.result&&Object.keys(output).every(k=>['result','meta','ok'].includes(k))?output.result:output;
}
function scenario(t,exe,ref){
  const dir=mkdtempSync(join(tmpdir(),'blood-memory-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const call=(args,ok=true)=>run(exe,dir,args,{ok,ref});
  const base={schemaVersion:3,lessonId:'lesson-000001',statement:'Read the recipient before accepting a submitted report.',appliesWhen:'Only an acknowledgement is available.',reconsiderWhen:'Recipient readback arrives.',source:{kind:'reference',ref:'synthetic:recipient/1'}};
  const second={...base,lessonId:'lesson-000002',title:'Read delivery before accepting',moments:['tool-choice','assessment']};
  const third={...base,lessonId:'lesson-000003',title:'Check a new case',moments:['planning']};
  const add=lesson=>call(['memory','add','--payload',JSON.stringify(lesson)]);
  const empty=call(['memory','list']);
  assert.equal(empty.total,0);assert.equal(empty.matched,0);assert.equal(existsSync(join(dir,'.arc-loop')),false,'read must not write');
  call(['memory','add','--payload',JSON.stringify({...base,appliesWhen:' '})],false);
  assert.equal(existsSync(join(dir,'.arc-loop')),false,'invalid lesson must not create store');
  for(const l of [base,second,third])assert.deepEqual(add(l),l);
  assert.deepEqual(add(base),base);
  call(['memory','add','--payload',JSON.stringify({...base,statement:'rewritten'})],false);
  const before=readFileSync(join(dir,'.arc-loop','memory',base.lessonId,'lesson.json'));
  const all=call(['memory','list']);
  assert.equal(all.total,3);assert.equal(all.matched,3);assert.equal(all.entries[0].headingSource,'statement');
  assert.equal(all.entries[1].headingSource,'title');
  assert.equal('statement' in all.entries[0],false);
  const moment=call(['memory','list','--moment','assessment']);
  assert.deepEqual(moment.entries.map(x=>[x.id,x.momentMatch]),[['lesson-000001','unmarked'],['lesson-000002','declared']]);
  assert.deepEqual(moment.omissions,{otherArchiveScope:0,moment:1,query:0});
  const full=call(['memory','list','--moment','assessment','--full']);
  assert.deepEqual(full.scope,moment.scope);assert.deepEqual(full.omissions,moment.omissions);
  assert.equal(full.entries[1].source.ref,base.source.ref);
  const query=call(['memory','list','--query','ACKNOWLEDGEMENT']);
  assert.equal(query.matched,3);
  assert.equal(call(['memory','show',base.lessonId]).archived,false);
  const archive=call(['memory','archive',base.lessonId,'--reason','Recipient now returns the complete artifact.']);
  assert.deepEqual(call(['memory','archive',base.lessonId,'--reason','Recipient now returns the complete artifact.']),archive);
  call(['memory','archive',base.lessonId,'--reason','Rewrite history'],false);
  const archived=call(['memory','show',base.lessonId]);
  assert.equal(archived.archived,true);assert.equal(archived.archivedReason,archive.reason);assert.deepEqual(archived.source,base.source);
  assert.deepEqual(readFileSync(join(dir,'.arc-loop','memory',base.lessonId,'lesson.json')),before);
  assert.equal(call(['memory','list']).omissions.otherArchiveScope,1);
  assert.equal(call(['memory','list','--archived']).matched,1);
  call(['memory','list','--moment','invalid'],false);
  return {empty: {total:empty.total,matched:empty.matched},moment,full,archived,archive,before:before.toString()};
}
test('native memory retains immutable experience, contextual scope and archive history; compare exact reference',t=>{
  assert.ok(candidate&&reference,'BLOOD_CLI and REFERENCE_CLI are required; missing execution is not parity evidence');
  const expected=scenario(t,reference,true);
  const observed=scenario(t,candidate,false);
  // Stable business values, not presentation detail.
  assert.deepEqual({...observed.moment,detail:undefined},{...expected.moment,detail:undefined});
  assert.deepEqual(observed.full,expected.full);
  assert.deepEqual(observed.archived,expected.archived);
  assert.deepEqual(observed.archive,expected.archive);
  assert.equal(observed.before,expected.before);
});
