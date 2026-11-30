// Skill names and descriptions (YAE original + final override) -> skills.json
const D=require('./db.js');const {win,hist,ref,str,subs}=D;
const L=D.byEdid['yaeSkillsDisplay'];const out={};
for(const k of subs(L,'LNAM').map(b=>ref(L,b.readUInt32LE(0)))){const r=win[k],o=hist[k][0];
  out[str(r,'FULL')]={desc:str(r,'DESC').replace(/\s+/g,' ').trim(),orig:str(o,'DESC').replace(/\s+/g,' ').trim()}}
require('fs').writeFileSync(__dirname+'/skills.json',JSON.stringify(out,null,1));
console.log(Object.keys(out).length,'skills');
