import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const cli=process.env.BLOOD_CLI;
assert.ok(cli,'Set BLOOD_CLI to the exact native executable');
test('native help, selector schema and MCP use actual current operation and error envelope',()=>{
 const cwd=mkdtempSync(join(tmpdir(),'native-delivery-interface-'));
 const run=(args,expected=0,input)=>{const p=spawnSync(cli,args,{cwd,input,encoding:'utf8'});assert.equal(p.status,expected,p.stderr+' '+p.stdout);return p.stdout;};
 const j=(...args)=>JSON.parse(run([...args,'--json']));
 try{
  for(const [args,keys] of [[['--help'],['Commands:','prepare','--format']],[['arc','--help'],['assign','verify']],[['prepare','--help'],['--tool-role','--all-tools']],[['arc','assign','--help'],['--question','--hypothesis','--target']],[['mcp','add','--help'],['--agent','--command']]]){const help=run(args);for(const key of keys)assert.ok(help.includes(key));}
  for(const op of ['create','plan','assign','check','verify','assess','show'])assert.equal(j('arc',op,'--schema').output.type,'object');
  const input=j('arc','assign','--schema').options;assert.deepEqual(new Set(input.required),new Set(['target','revision']));for(const key of ['question','hypothesis','plan','sample'])assert.ok(input.properties[key]);
  const assessment=j('arc','assess','--schema').options.properties.judgement.properties.evidence.items;assert.deepEqual(assessment.required,['criterionId']);for(const key of ['question','hypothesis','address','plan','target','revision','sample','checkId'])assert.ok(assessment.properties[key]);
  const arc=j('arc','create','--ideal','Read report','--criteria','[{"id":"ISC-1","criterion":"Report visible"}]').arcId;
  const pred={goal:'Read report',observation:'Report exists',hypothesis:'Reader receives body',alternative:'Empty',intervention:'Inspect report',falsifier:'Empty',checks:['Report body readable']};
  j('arc','plan',arc,'--question','Can reader read?','--prediction',JSON.stringify(pred));
  const req=(id,method,params)=>({jsonrpc:'2.0',id,method,params});
  const entries=[req(1,'initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'check',version:'1'}}),{jsonrpc:'2.0',method:'notifications/initialized'},req(2,'tools/list',{}),req(3,'tools/call',{name:'arc_assign',arguments:{arc,question:'Can reader read?',hypothesis:'Reader receives body',target:'report.txt',revision:'rev'}}),req(4,'tools/call',{name:'arc_assign',arguments:{arc,question:'not matching',target:'report.txt',revision:'rev'}})];
  const output=Object.fromEntries(run(['--mcp'],0,entries.map(JSON.stringify).join('\n')+'\n').trim().split('\n').map(line=>{const x=JSON.parse(line);return [x.id,x];}));
  const card=output[2].result.tools.find(x=>x.name==='arc_assign');assert.deepEqual(new Set(card.inputSchema.required),new Set(['arc','target','revision']));assert.ok(card.inputSchema.properties.question);
  assert.equal(output[3].result.isError,false);assert.equal(JSON.parse(output[3].result.content[0].text).assignment.target,'report.txt');
  assert.equal(output[4].result.isError,true);const error=JSON.parse(output[4].result.content[0].text);const cliError=JSON.parse(run(['arc','assign',arc,'--question','not matching','--target','report.txt','--revision','rev','--json'],2));assert.deepEqual(error,cliError);assert.equal(error.code,'NO_MATCHING_PLAN');
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
