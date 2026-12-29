// Test orchestration only. The candidate must be a native ELF executable;
// this module never implements or forwards a product command for it.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
const sha = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
export const referenceRevision = '946bac9f505ee7c0d9f06c649d82a656cc9e19dd';
const groupNames = ['arc','history','memory','tools','vision'];
const packageNames = ['release-evidence','isa-quality','effect-quality','outcome-review','experience-guide','harness-improvement'];
export function command(binary, args, {cwd, env, reference=false}={}) {
  const proc=spawnSync(reference?process.execPath:binary,reference?[binary,...args]:args,{cwd,env,encoding:'utf8',timeout:30000,maxBuffer:16000000});
  if(proc.error)throw proc.error;
  return {status:proc.status,stdout:proc.stdout,stderr:proc.stderr};
}
const ok = r=>{assert.equal(r.status,0,r.stderr+'\n'+r.stdout);return r.stdout;};
const parsed=r=>JSON.parse(ok(r));
function commandsOf(help){const section=help.split('Commands:\n')[1]?.split('\n\n')[0]??'';return [...section.matchAll(/^  ([a-z][a-z-]+)\s{2,}/gmu)].map(m=>m[1]);}
export function mcpSession(binary,{cwd,env,reference=false}){
  const child=spawn(reference?process.execPath:binary,reference?[binary,'--mcp']:['--mcp'],{cwd,env,stdio:['pipe','pipe','pipe']});
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]();let seq=0,stderr='';child.stderr.on('data',x=>stderr+=x);let closing=false;
  const request=async(method,params={})=>{const id=++seq;child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');let timer;try{return await Promise.race([(async()=>{while(true){const next=await lines.next();if(next.done)throw new Error('MCP ended: '+stderr);const r=JSON.parse(next.value);if(r.id===id)return r;}})(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('MCP timeout: '+method)),15000)})]);}finally{clearTimeout(timer)}};
  const notify=(method,params={})=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',method,params})+'\n');
  return {request,notify,close(){if(!closing){closing=true;child.stdin.end();child.kill();}}};
}
export async function collectReference(binary, root){
  const current=spawnSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'});assert.equal(current.stdout.trim(),referenceRevision);
  const work=mkdtempSync(join(tmpdir(),'blood-delivery-reference-'));const cwd=join(work,'project'),home=join(work,'home');mkdirSync(cwd);mkdirSync(home);symlinkSync(join(root,'node_modules'),join(cwd,'node_modules'));
  const env={...process.env,HOME:home,USERPROFILE:home,XDG_CONFIG_HOME:home};const opts={cwd,env,reference:true};
  try{
    const rootHelp=ok(command(binary,['--help'],opts));const groups=commandsOf(rootHelp);assert.deepEqual(groups,['arc','history','memory','prepare','tools','vision']);
    const operations=[[],['prepare']];for(const g of groupNames)for(const leaf of commandsOf(ok(command(binary,[g,'--help'],opts))))if(!(g==='tools'&&leaf==='call'))operations.push([g,leaf]);
    const schemas=operations.map(args=>({command:args.join(' ')||'<root>',schema:parsed(command(binary,[...args,'--schema','--json'],opts))}));
    // These are built-in integrations. Do not run --schema here: it invokes actual installation on the reference.
    const integrationNames=[['completions'],['skills','add'],['skills','list'],['mcp','add'],['mcp','doctor']];
    const integrations=integrationNames.map(args=>({command:args.join(' '),help:ok(command(binary,[...args,'--help'],opts))}));
    const packages=[];for(const name of packageNames){const pkg=JSON.parse(readFileSync(join(root,'src/tools',name,'package.json'),'utf8')),m=JSON.parse(readFileSync(join(root,'src/tools',name,'tools.json'),'utf8'));const tools=[];for(const declared of m.tools){const selected=parsed(command(binary,['tools','list','--json'],opts)).find(t=>t.id===declared.id);if(selected){assert.equal(selected.package,pkg.name);assert.equal(selected.state,'active');}else {const attach=parsed(command(binary,['tools','add',pkg.name,'--tool',declared.id,'--json'],opts));assert.ok(attach);}const schema=parsed(command(binary,['tools','call',declared.id,'--schema','--json'],opts));tools.push({descriptor:declared,schema});}packages.push({package:pkg.name,version:pkg.version,tools});}
    const llms=ok(command(binary,['--llms'],opts)),llmsFull=ok(command(binary,['--llms-full'],opts));
    const formats={};for(const format of ['toon','json','yaml','md','jsonl'])formats[format]=ok(command(binary,['prepare','--format',format],opts));
    const mcp=mcpSession(binary,opts);let mcpTools;try{const init=await mcp.request('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'delivery-reference',version:'1'}});assert.ok(init.result,JSON.stringify(init));mcp.notify('notifications/initialized');const listing=await mcp.request('tools/list');assert.ok(listing.result?.tools);mcpTools=listing.result.tools.map(t=>({name:t.name,inputSchema:t.inputSchema}));}finally{mcp.close();}
    // An exposed schema is not an executed semantic operation. All candidate states remain open until independent integrated tests.
    return {reference:{revision:referenceRevision,version:'0.41.1'},groups,operations:schemas,integrations,toolboxes:packages,mcpTools,llms,manifestFullSha256:sha(llmsFull),formats:Object.keys(formats),scope:'Synthetic fresh project reference discovery only. Candidate parity is unverified.'};
  }finally{rmSync(work,{recursive:true,force:true});}
}
