import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync,chmodSync,cpSync} from 'node:fs';
import {join,delimiter} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
const binary=process.env.BLOOD_CLI,reference=process.env.REFERENCE_CLI,helper=process.env.REFERENCE_ADD_MCP;
assert.ok(binary&&reference&&helper,'Set exact native binary, reference CLI and official pinned add-mcp executable');
function workspace(t){
 const root=mkdtempSync(join(tmpdir(),'blood-mcp-registration-')),cwd=join(root,'project'),home=join(root,'home'),bin=join(root,'bin');
 for(const d of [cwd,home,bin])mkdirSync(d);
 // The pinned reference uses npx add-mcp with no version. Pin only the package runner
 // boundary to the installed official helper; no mock config writer or custom server execution.
 const npx=join(bin,'npx');writeFileSync(npx,'#!/bin/sh\n[ "$1" = add-mcp ] || exit 99\nshift\nexec "$REFERENCE_ADD_MCP" "$@"\n');chmodSync(npx,0o700);
 const env={...process.env,HOME:home,CODEX_HOME:join(home,'.codex'),XDG_CONFIG_HOME:join(home,'.config'),CLAUDE_CONFIG_DIR:join(home,'.claude'),REFERENCE_ADD_MCP:helper,PATH:[bin,process.env.PATH].join(delimiter),npm_config_user_agent:'npm/10'};
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 return {root,cwd,home,env};
}
function run(w,cli,args,ok=true){const isRef=cli===reference;const r=spawnSync(isRef?process.execPath:cli,isRef?[cli,...args,'--format','json']:[...args,'--json'],{cwd:w.cwd,env:w.env,encoding:'utf8',timeout:30000});assert.ifError(r.error);if(!ok){assert.notEqual(r.status,0,r.stdout);return}assert.equal(r.status,0,r.stderr+' '+r.stdout);return JSON.parse(r.stdout)}
const read=(w,p)=>JSON.parse(readFileSync(join(w.cwd,p)));
function amp(w){return read(w,'.amp/settings.json')['amp.mcpServers']['arc-loop']}
function file(w,p,o){mkdirSync(join(w.cwd,p.split('/').slice(0,-1).join('/')),{recursive:true});writeFileSync(join(w.cwd,p),JSON.stringify(o))}
test('explicit Amp custom command quotes and metadata are reference exact; registration never executes the given command',t=>{
 const ref=workspace(t),native=workspace(t),command='custom-runner "folder with spaces" --probe \'café test\'';
 for(const w of [ref,native])file(w,'.amp/settings.json',{untouched:3,'amp.mcpServers':{other:{command:'other'},'arc-loop':{env:{KEEP:'true'}}}});
 const args=['mcp','add','--no-global','--agent=amp',`--command=${command}`];
 const r=run(ref,reference,args),b=run(native,binary,args);
 assert.equal(b.command,r.command);assert.deepEqual(b.agents,r.agents);assert.deepEqual(amp(native),amp(ref));assert.deepEqual(amp(native),{env:{KEEP:'true'},command:'custom-runner',args:['folder with spaces','--probe','café test']});
 assert.deepEqual(read(native,'.amp/settings.json'),read(ref,'.amp/settings.json'));
});
test('default no-agent discovers existing project Cursor and Codex plus Amp; exact custom startup metadata',t=>{
 const ref=workspace(t),native=workspace(t),command='custom-runner --mcp arg';
 for(const w of [ref,native]){
  file(w,'.cursor/mcp.json',{mcpServers:{other:{command:'other'}}});mkdirSync(join(w.cwd,'.codex'));writeFileSync(join(w.cwd,'.codex/config.toml'),'# preserved\nmodel = "test"\n');
 }
 const args=['mcp','add','--no-global','-c',command];
 const r=run(ref,reference,args),b=run(native,binary,args);
 assert.equal(b.command,r.command);assert.deepEqual(b.agents.sort(),r.agents.sort());
 assert.deepEqual(amp(native),amp(ref));assert.deepEqual(read(native,'.cursor/mcp.json'),read(ref,'.cursor/mcp.json'));
 const codexN=readFileSync(join(native.cwd,'.codex/config.toml'),'utf8'),codexR=readFileSync(join(ref.cwd,'.codex/config.toml'),'utf8');
 for(const s of [codexN,codexR]){assert.match(s,/command\s*=\s*"custom-runner"/);assert.match(s,/args\s*=\s*\[\s*"--mcp",\s*"arg"\s*\]/);assert.ok(s.includes('model = "test"'))}
 assert.equal(existsSync(join(native.cwd,'.mcp.json')),false);
});
test('multiple explicit agents and malformed options fail before unrelated writes',t=>{
 const ref=workspace(t),native=workspace(t),command='toolbox --mcp';
 const args=['mcp','add','--no-global','--agent','cursor','--agent=amp','-c='+command];
 const r=run(ref,reference,args),b=run(native,binary,args);
 assert.deepEqual(b.agents.sort(),r.agents.sort());assert.deepEqual(amp(native),amp(ref));assert.deepEqual(read(native,'.cursor/mcp.json'),read(ref,'.cursor/mcp.json'));
 for(const cli of [reference,binary]){const w=workspace(t);run(w,cli,['mcp','add','--no-global','--agent','amp','--command','--agent','cursor'],false);assert.equal(existsSync(join(w.cwd,'.amp/settings.json')),false)}
});

test('default discovery without a command override records native binary and discovers only applicable native configs',t=>{
 const ref=workspace(t),native=workspace(t);
 for(const w of [ref,native])file(w,'.cursor/mcp.json',{mcpServers:{}});
 const args=['mcp','add','--no-global'];
 const r=run(ref,reference,args),b=run(native,binary,args);
 assert.deepEqual(b.agents.sort(),r.agents.sort());assert.deepEqual(b.agents.sort(),['Amp','Cursor']);
 assert.equal(amp(native).command,binary);assert.deepEqual(amp(native).args,['--mcp']);
 assert.equal(read(native,'.cursor/mcp.json').mcpServers['arc-loop'].command,binary);
 assert.ok(r.command.endsWith(' --mcp'));assert.equal(existsSync(join(native.cwd,'.codex/config.toml')),false);
});
test('native custom command retains quoted argv across all selected config formats',t=>{
 const w=workspace(t),command='custom-runner --mcp "arg with spaces"';
 run(w,binary,['mcp','add','--no-global','--agent','cursor','--agent','codex','--agent','amp','--command',command]);
 assert.deepEqual(amp(w).args,['--mcp','arg with spaces']);assert.deepEqual(read(w,'.cursor/mcp.json').mcpServers['arc-loop'].args,['--mcp','arg with spaces']);
 assert.match(readFileSync(join(w.cwd,'.codex/config.toml'),'utf8'),/args\s*=\s*\[\s*"--mcp",\s*"arg with spaces"\s*\]/);
});
test('pinned external reference quote parser divergence is explicit, not a byte-parity claim',t=>{
 const ref=workspace(t),command='custom-runner --mcp "arg with spaces"';
 run(ref,reference,['mcp','add','--no-global','--agent','cursor','--agent','amp','--command',command]);
 assert.deepEqual(amp(ref).args,['--mcp','arg with spaces']);
 assert.deepEqual(read(ref,'.cursor/mcp.json').mcpServers['arc-loop'].args,['--mcp','"arg','with','spaces"']);
});
test('global default is bounded to a disposable home and preserves unrelated config',t=>{
 const ref=workspace(t),native=workspace(t);
 for(const w of [ref,native]){mkdirSync(join(w.home,'.cursor'));writeFileSync(join(w.home,'.cursor/mcp.json'),JSON.stringify({mcpServers:{other:{command:'other'}}}));}
 const args=['mcp','add','--command','custom-runner --mcp'];
 const r=run(ref,reference,args),b=run(native,binary,args);assert.deepEqual(b.agents.sort(),r.agents.sort());
 const readHome=(w,p)=>JSON.parse(readFileSync(join(w.home,p)));
 assert.deepEqual(readHome(native,'.cursor/mcp.json'),readHome(ref,'.cursor/mcp.json'));
 assert.deepEqual(readHome(native,'.config/amp/settings.json'),readHome(ref,'.config/amp/settings.json'));
 assert.equal(existsSync(join(native.cwd,'.cursor/mcp.json')),false);
});
test('official registration adapter discovers Pi, OpenCode, and VS Code with exact project-specific config',t=>{
 const ref=workspace(t),native=workspace(t);
 for(const w of [ref,native]){
  file(w,'.pi/mcp.json',{mcpServers:{other:{command:'other'}}});
  file(w,'opencode.json',{mcp:{other:{type:'local',command:['other']}}});
  file(w,'.vscode/mcp.json',{servers:{other:{command:'other'}}});
 }
 const args=['mcp','add','--no-global','--command','custom-runner --mcp'];
 const r=run(ref,reference,args),b=run(native,binary,args);assert.deepEqual(b.agents.sort(),r.agents.sort());
 assert.ok(b.agents.includes('Pi')&&b.agents.includes('OpenCode')&&b.agents.includes('VS Code'));
 assert.deepEqual(read(native,'.pi/mcp.json'),read(ref,'.pi/mcp.json'));
 assert.deepEqual(read(native,'opencode.json'),read(ref,'opencode.json'));
 assert.deepEqual(read(native,'.vscode/mcp.json'),read(ref,'.vscode/mcp.json'));
 assert.deepEqual(amp(native),amp(ref));
 assert.equal(existsSync(join(native.cwd,'.cursor/mcp.json')),false);
});
test('explicit Pi and OpenCode registrations preserve correct typed argv and invalid client fails before any write',t=>{
 const w=workspace(t),command='custom-runner --mcp "arg with spaces"';
 run(w,binary,['mcp','add','--no-global','--agent','pi','--agent','opencode','--command',command]);
 assert.deepEqual(read(w,'.pi/mcp.json').mcpServers['arc-loop'].args,['--mcp','arg with spaces']);
 assert.deepEqual(read(w,'opencode.jsonc').mcp['arc-loop'].command,['custom-runner','--mcp','arg with spaces']);
 const rejected=workspace(t);run(rejected,binary,['mcp','add','--no-global','--agent','pi','--agent','not-a-client','--agent','amp'],false);
 assert.equal(existsSync(join(rejected.cwd,'.pi/mcp.json')),false);assert.equal(existsSync(join(rejected.cwd,'.amp/settings.json')),false);
});

test('standalone native binary never silently falls back when the explicit registration adapter is unavailable',t=>{
 const w=workspace(t),standalone=join(w.root,'standalone');cpSync(binary,standalone);chmodSync(standalone,0o700);
 const version=spawnSync(standalone,['--version'],{cwd:w.cwd,env:w.env,encoding:'utf8'});assert.equal(version.status,0);
 run(w,standalone,['mcp','add','--no-global','--agent','pi'],false);
 assert.equal(existsSync(join(w.cwd,'.pi/mcp.json')),false);
 run(w,standalone,['mcp','add','--no-global','--agent','amp']);
 assert.ok(existsSync(join(w.cwd,'.amp/settings.json')));
});
