const fs=require('fs'),path=require('path');
const root='G:/LoreOut';
const mods=fs.readFileSync(root+'/profiles/LoreOut/modlist.txt','utf8').split(/\r?\n/).filter(l=>l.startsWith('+')).map(l=>l.slice(1));
const Y='You Are Exceptional - Skills and Perk Overhaul';
const yi=mods.indexOf(Y);
function walk(d,base,out){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p,base,out);else out.push(path.relative(base,p).toLowerCase().split(path.sep).join("/"))}return out}
const yf=new Set(walk(path.join(root,'mods',Y),path.join(root,'mods',Y),[]).filter(f=>f!=='meta.ini'));
const hits={};
const higher=mods.slice(0,yi).map(m=>[m,path.join(root,'mods',m)]).concat([['<overwrite>',path.join(root,'overwrite')]]);
for(const [m,d] of higher){let fl;try{fl=walk(d,d,[])}catch(e){continue}
  for(const f of fl)if(yf.has(f))(hits[m]=hits[m]||[]).push(f)}
for(const m in hits){const ext={};for(const f of hits[m]){const e=path.extname(f);ext[e]=(ext[e]||0)+1}console.log(m,JSON.stringify(ext));console.log('   ',hits[m].filter(f=>!/\.(nif|dds|swf)$/.test(f)).slice(0,40).join('\n    '))}
// also the overwrite folder interesting files
console.log('overwrite has:',walk(path.join(root,'overwrite'),path.join(root,'overwrite'),[]).filter(f=>/yae|exceptional|pppl|mcm\/settings/i.test(f)));
