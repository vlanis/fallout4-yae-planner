const fs=require('fs');const D=require('./db.js');const {win,hist,ref,ed,str,subs}=D;
const src=fs.readFileSync('G:/LoreOut/mods/You Are Exceptional - Skills and Perk Overhaul/Scripts/Source/User/YAE/Fragments/Quests/QF_yaeBackgroundsQuest.psc','utf8');
const stages={};let cur=null;
for(const l of src.split(/\r?\n/)){let m;
  if(m=l.match(/^Function Fragment_Stage_(\d+)_/)){cur=+m[1];stages[cur]={mods:{},perks:[]};continue}
  if(cur==null)continue;
  if(m=l.match(/^\s*LUMQ\.Skill(Bonus|Penalty)\(LUMQ\.(\w+),\s*[\d.]+,\s*LUMQ\.\w+,\s*([\d.]+)\)/))stages[cur].mods[m[2]]=(m[1]==='Bonus'?1:-1)*+m[3];
  if(m=l.match(/^\s*PlayerRef\.AddPerk\((\w+)/))stages[cur].perks.push(m[1]);
}
const L=D.byEdid['yaeBackgroundsDefault'];const orig=subs(hist[L.key][0],'LNAM').map(b=>ref(hist[L.key][0],b.readUInt32LE(0))).filter(k=>/^yaeBackground_/.test(ed(k)));
const out=[];
orig.forEach((k,i)=>{const r=win[k];const desc=str(r,'DESC').replace(/\s+/g,' ');const st=stages[i+1]||{};
  // parse description mods
  const dm={};for(const m of desc.matchAll(/([A-Z][a-z]+) ([+-]\d+)/g))dm[m[1]]=+m[2];
  const diff=Object.keys({...dm,...st.mods}).filter(s=>dm[s]!==(st.mods||{})[s]&&!(s==='Engineer'));
  out.push({edid:ed(k),name:str(r,'FULL'),stage:i+1,mods:st.mods,perks:st.perks,desc});
  console.log(String(i+1).padStart(2),str(r,'FULL').padEnd(32),JSON.stringify(st.mods),st.perks&&st.perks.join(','),diff.length?' DESC MISMATCH '+JSON.stringify(dm):'');
});
fs.writeFileSync(__dirname+'/bgs.json',JSON.stringify(out,null,1));
console.log(Object.keys(stages).length,'stages');
