// Explicit external client registration adapter. Product execution stays native Blood.
// The pinned official add-mcp API owns detection and client-specific configuration.
import { readFileSync } from 'node:fs';
import { agents,detectProjectAgents,detectGlobalAgents,getAgentTypes,upsertServer } from 'add-mcp';
const response=(ok,agents,failed=[])=>process.stdout.write(JSON.stringify({ok,agents,failed})+'\n');
try {
  const request=JSON.parse(readFileSync(0,'utf8'));
  const {local,targets,command,args}=request;
  if(typeof local!=='boolean'||!Array.isArray(targets)||!targets.every(x=>typeof x==='string')||
     typeof command!=='string'||!command.trim()||!Array.isArray(args)||!args.every(x=>typeof x==='string')) {
    response(false,[],['INVALID_REGISTRATION_REQUEST']);
  } else {
    let selected=targets;
    if(!selected.length){
      const detected=local?detectProjectAgents(process.cwd()):await detectGlobalAgents();
      selected=detected.length?detected:getAgentTypes().filter(id=>!local||agents[id].localConfigPath);
    }
    selected=[...new Set(selected.filter(id=>id!=='amp'))];
    const invalid=selected.filter(id=>!Object.hasOwn(agents,id)||(local&&!agents[id].localConfigPath));
    if(invalid.length){response(false,[],invalid); }
    else {
      const completed=[],failed=[];
      for (const id of selected) {
        const result=upsertServer(id,'arc-loop',{command,args},{local,cwd:process.cwd()});
        if(result.success)completed.push(agents[id].displayName);else failed.push(id);
      }
      response(failed.length===0,completed,failed);
    }
  }
}catch{response(false,[],['REGISTRATION_HELPER_FAILED']);}
