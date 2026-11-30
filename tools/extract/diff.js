// Lists perk-by-perk differences between YAE and LoreOut -> perk-diff.md (pasted into LoreOut-vs-YAE.md)
const d=require('./yaedata.json');const fs=require('fs');
const lines=[];
const nums=s=>(s.match(/[+-]?\d+(\.\d+)?%?/g)||[]).join(' ');
for(const[sec,ps]of d.sections){
  const rows=[];
  for(const p of ps){const x=d.perks[p];if(!x.l)continue;const y=x.y,l=x.l;const ch=[];
    if(y.length!==l.length)ch.push(`ranks ${y.length} → ${l.length}`);
    const rq=r=>r.map(q=>q[0].join(', ')).join(' / ');
    if(rq(y.slice(0,l.length))!==rq(l))ch.push(`requirements: ${rq(y)} → ${rq(l)}`);
    const effChanged=l.some((r,i)=>!y[i]||y[i][1]!==r[1]);
    if(effChanged){const diffNums=l.map((r,i)=>y[i]&&nums(y[i][1])!==nums(r[1])?`rank ${i+1}: “${r[1]}”`:null).filter(Boolean);
      ch.push(diffNums.length?'new effect text, '+diffNums.join('; '):'description reworded (same numbers)')}
    if(ch.length)rows.push(`- **${p}**: ${ch.join('. ')}`)}
  if(rows.length)lines.push(`\n### ${sec}\n`,...rows);
}
fs.writeFileSync(__dirname+'/perk-diff.md',lines.join('\n')+'\n');
console.log(lines.filter(l=>l.startsWith('- ')).length,'perks listed');
