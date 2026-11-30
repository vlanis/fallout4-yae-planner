// map active plugins to their mod folder, and find ones with YAE as master
const fs=require('fs'),path=require('path');const {readPlugin}=require('./esp.js');
const root='G:/LoreOut';
const mods=fs.readFileSync(root+'/profiles/LoreOut/modlist.txt','utf8').split(/\r?\n/).filter(l=>l.startsWith('+')).map(l=>l.slice(1));
// modlist: first line = highest priority
const lo=fs.readFileSync(root+'/profiles/LoreOut/loadorder.txt','utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#'));
const loc={};
for(const m of mods.slice().reverse()){const d=path.join(root,'mods',m);try{for(const f of fs.readdirSync(d))if(/\.es[pml]$/i.test(f))loc[f.toLowerCase()]=d+'/'+f}catch(e){}}
const yi=lo.indexOf('You Are Exceptional.esp');
const res=[];
for(let i=0;i<lo.length;i++){const p=loc[lo[i].toLowerCase()];if(!p)continue;
  try{const pl=readPlugin(p);if(pl.masters.includes('You Are Exceptional.esp'))res.push([i,lo[i],p,pl.recs.length])}catch(e){}}
console.log('YAE index',yi,'of',lo.length);console.log(res.map(r=>r.join(' | ')).join('\n'));
fs.writeFileSync(__dirname+'/loc.json',JSON.stringify({lo,loc}));
