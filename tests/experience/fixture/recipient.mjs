import {readFileSync} from 'node:fs';
const report=JSON.parse(readFileSync(process.argv[2],'utf8'));
const expected=JSON.parse(readFileSync(process.argv[3],'utf8'));
const issues=[];
for(const e of expected.sections){
 const r=report.sections.find(x=>x.id===e.id);
 if(!r||r.status!==e.status||r.source!==e.source)issues.push(e.id);
}
if(report.sections.length!==expected.sections.length)issues.push('section-count');
console.log(JSON.stringify({reader:'release recipient',issue:expected.issue,accepted:issues.length===0,issues,rows:report.sections.length}));
process.exitCode=issues.length?1:0;
