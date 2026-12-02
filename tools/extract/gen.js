// Build planner data (YAE original + LoreOut final) from perks.json / plugin DB / scripts
const fs=require('fs');const D=require('./db.js');const {win,hist,ref,ed,str,subs}=D;
const P=require('./perks.json');const BG=require('./bgs.json');const SKJ=require('./skills.json');
const YDIR='G:/LoreOut/mods/You Are Exceptional - Skills and Perk Overhaul/Scripts/Source/User/YAE/';
const ws=s=>s.replace(/\s+/g,' ').trim();
const norm=s=>s.toLowerCase().replace(/\([^)]*\)/g,'').replace(/[^a-z]/g,'');
const SKILLS=Object.keys(SKJ);const ATTRS=['Strength','Perception','Endurance','Charisma','Intelligence','Agility','Luck'];
const PAIRS={'Action Boy':'Action Boy/Girl','Action Girl':'Action Boy/Girl','Roxbury King':'Roxbury King/Queen','Roxbury Queen':'Roxbury King/Queen','Party Boy':'Party Boy/Girl','Party Girl':'Party Boy/Girl','Murky Merman':'Murky Merman/Mermaid','Murky Mermaid':'Murky Merman/Mermaid'};
const DUPS=new Set(['Alcohol Immunity','Olympic Swimmer','Atlantian Origin']);
const trunc=ch=>ch.slice(0,Math.min(ch.length,ch[0].data.ranks||1));
const warn=[];
const sections=[];const perks={};const seen=new Set();
for(const o of P){
  if(/Training$/.test(o.fin[0].name))continue;
  const sec=o.sec==='SPECIAL'?'General':o.sec;
  let s=sections.find(x=>x[0]===sec);if(!s){s=[sec,[]];sections.push(s)}
  const nm=PAIRS[o.fin[0].name]||o.fin[0].name;const merged=nm!==o.fin[0].name||DUPS.has(nm);
  const fin=trunc(o.fin),orig=trunc(o.orig);
  if(o.fin.length!==fin.length||o.orig.length!==orig.length)warn.push(`chain cut: ${nm} fin ${o.fin.length}->${fin.length} orig ${o.orig.length}->${orig.length}`);
  if(seen.has(nm)){
    const a=perks[nm];const sig=ch=>JSON.stringify(ch.map(p=>[p.data.level,p.conds.filter(c=>c.fn!=='fn70')]));
    if(sig(a._fin)!==sig(fin))warn.push(`gender variants differ (LO): ${o.fin[0].name} vs ${a._first}`);
    if(sig(a._orig)!==sig(orig))warn.push(`gender variants differ (YAE): ${o.fin[0].name} vs ${a._first}`);
    continue}
  seen.add(nm);s[1].push(nm);perks[nm]={_fin:fin,_orig:orig,_merged:merged,_first:o.fin[0].name,origName:o.orig[0].name};
}
const perkNorm={};for(const n in perks){perkNorm[norm(n)]=n;for(const part of n.split('/'))perkNorm[norm(part)]=n;perkNorm[norm(perks[n].origName)]=n}
const AVMAP={'souldrinker':'(-Vampire-) Blood Drinker'};
const bgNames=BG.map(b=>b.name);
const bgCanon=b=>bgNames.find(x=>norm(x)===norm(b))||(warn.push('unknown bg '+b),b);
function pname(a){if(SKILLS.includes(a)||ATTRS.includes(a))return a;const k=norm(a);if(AVMAP[k])return AVMAP[k];if(perkNorm[k])return perkNorm[k];warn.push('unmatched name: '+a);return a}
function tokens(p,merged){
  const out=[`Lv ${p.data.level||1}`];let grp=[];const groups=[];
  for(const c of p.conds){grp.push(c);if(!c.or){groups.push(grp);grp=[]}}if(grp.length)groups.push(grp);
  for(const g of groups){
    const t=g.map(c=>{
      if(c.fn==='fn70')return merged?null:(c.a==='0'?'Male':'Female');
      if(c.fn==='GetBaseValue'||c.fn==='GetValue'||c.fn==='HasPerk'){
        const bgDirect=c.fn==='HasPerk'&&bgNames.includes(c.a);
        const isBg=bgDirect||/^Background: /.test(c.a),isTr=/^\(Trait\) /.test(c.a);
        const nm=bgDirect?'Background: '+c.a:isBg?'Background: '+bgCanon(c.a.slice(12)):isTr?'Trait: '+c.a.slice(8):pname(c.a);
        const isPerk=!SKILLS.includes(nm)&&!ATTRS.includes(nm)&&!isBg&&!isTr;
        if(c.fn==='HasPerk'){const has=(c.op==='=='&&c.v>=1)||(c.op==='!='&&c.v===0)||(c.op==='>='&&c.v>=1);return has?`${nm} 1`:`Not ${nm}`}
        if(c.op==='=='&&c.v===0)return `Not ${nm}`;
        if(c.op==='=='&&c.v===1&&isPerk)return `${nm} 1`;
        if(c.op==='>=')return `${nm} ${c.v}`;
        if(c.op==='<=')return `${nm} at most ${c.v}`;
        if(c.op==='<')return `${nm} below ${c.v}`;
        warn.push('odd cond '+JSON.stringify(c));return `${nm} ${c.op} ${c.v}`}
      warn.push('odd fn '+JSON.stringify(c));return null}).filter(Boolean);
    if(!t.length)continue;
    if(t.length===1){out.push(t[0]);continue}
    const m=t.map(x=>x.match(/^(.*) (\d+)$/));
    if(m.every(x=>x&&x[2]===m[0][2]))out.push(m.map(x=>x[1]).join(' or ')+' '+m[0][2]);else out.push(t.join(' or '));
  }
  return [...new Set(out)];
}
const ranksOf=(ch,merged)=>ch.map(p=>[tokens(p,merged),ws(p.desc)]);
const PERKS={};
for(const n in perks){const p=perks[n];const y=ranksOf(p._orig,p._merged),l=ranksOf(p._fin,p._merged);
  if(n==='Party Boy/Girl')for(const r of y.concat(l))r[1]+=' (Party Girl needs only level 3.)';
  PERKS[n]={y};if(JSON.stringify(y)!==JSON.stringify(l))PERKS[n].l=l;
  if(p.origName!==p._first&&!PAIRS[p._first])warn.push(`renamed by LO: ${p.origName} -> ${p._first}`)}
// skills: governing attribute from the per-attribute display lists
const GOV={};for(const a of ['Strength','Perception','Endurance','Charisma','Intelligence','Agility']){const L=D.byEdid['yae'+a+'SkillsDisplay'];for(const k of subs(L,'LNAM').map(b=>ref(L,b.readUInt32LE(0))))GOV[str(win[k],'FULL')]=a[0]}
const SK=SKILLS.map(n=>{const s=SKJ[n];const o={n,a:GOV[n]||'L',y:s.orig.replace(/^\[\w+\] /,'')};const l=s.desc.replace(/^\[\w+\] /,'');if(l!==o.y)o.l=l;return o});
// traits
const TL=D.byEdid['yaeTraitsDefault'];const {perkInfo}=require('./perks.js');
const TRAITS=subs(TL,'LNAM').map(b=>ref(TL,b.readUInt32LE(0))).map(k=>{const f=perkInfo(win[k]),o=perkInfo(hist[k][0]);
  const t={n:o.name.replace(/^\(Trait\) /,''),d:ws(o.desc),r:tokens(Object.assign({},o,{data:{level:1}}),false).slice(1)};
  const ln=f.name.replace(/^\(Trait\) /,'');if(ln!==t.n)t.ln=ln;if(ws(f.desc)!==t.d)t.ld=ws(f.desc);return t});
// backgrounds: free perks from the stage fragment, perklines from the trigger script
const trig=fs.readFileSync(YDIR+'SkillPointsTriggerScript.psc','utf8');
const prog={};let curBg=null;
for(const l of trig.split(/\r?\n/)){let m;if(m=l.match(/HasPerk\((\w+)\) && \(!ab/))curBg=m[1];if(curBg&&(m=l.match(/BackgroundPerkProgression_(\d)\((\w+?)0?1,/)))prog[curBg]={n:+m[1],perk:m[2]}}
const PROPMAP={awareness:'Override Command',shakenotstirred:'Shaken Not Stirred',roxburyking:'Roxbury King/Queen',roxburyqueen:'Roxbury King/Queen',partyboy:'Party Boy/Girl',partygirl:'Party Boy/Girl'};
const propPerk=p=>{const k=norm(p.replace(/\d+$/,''));return PROPMAP[k]||perkNorm[k]||(warn.push('bg perk unmatched '+p),p)};
const LBG=D.byEdid['yaeBackgroundsDefault'];
const loBg=new Set(subs(LBG,'LNAM').map(b=>ed(ref(LBG,b.readUInt32LE(0)))));
const BGS=BG.map(b=>{const key=b.edid.replace('yaeBackground_','');
  const raw=str(win[D.byEdid[b.edid].key],'DESC');const parts=raw.split(/\r?\n/).map(ws).filter(Boolean);
  const quote=parts[0].replace(/^"|"$/g,'');const gear=parts.slice(-1)[0];
  const ps=[...new Set(b.perks.map(propPerk))];
  const pr=prog[key];const pp=pr&&propPerk(pr.perk);
  if(pr&&!ps.includes(pp))warn.push('prog perk not in stage '+key);
  const o={n:b.name,q:quote,g:gear,m:b.mods,p:ps.map(p=>[p,p===pp?pr.n:1])};if(!loBg.has(b.edid))o.x=1;return o});
// Skill Packages: InitScript.AddBackgrounds adds these five to the Backgrounds menu after the form list,
// so they're in both rule sets. Each costs the background pick; stages 901-905 give +10 to a skill group.
{const init=fs.readFileSync(YDIR+'InitScript.psc','utf8');
  const af=init.slice(init.indexOf('Function AddBackgrounds'));const props=[...af.slice(0,af.indexOf('EndFunction')).matchAll(/BackgroundsFormList\.AddForm\((\w+)\)/g)].map(m=>m[1]).filter(p=>p!=="BackgroundToAdd");
  const qf=fs.readFileSync(YDIR+'Fragments/Quests/QF_yaeBackgroundsQuest.psc','utf8');const pst={};let cur=null;
  for(const l of qf.split(/\r?\n/)){let m;if(m=l.match(/^Function Fragment_Stage_(\d+)_/)){cur=+m[1];continue}
    if(cur>900&&cur<999&&(m=l.match(/^\s*LUMQ\.Skill(Bonus|Penalty)\(LUMQ\.(\w+),\s*[\d.]+,\s*LUMQ\.\w+,\s*([\d.]+)\)/)))(pst[cur]=pst[cur]||{})[m[2]]=(m[1]==='Bonus'?1:-1)*+m[3]}
  const key=m=>Object.keys(m).sort().join();
  for(const p of props){const r=D.byEdid['yaeBackgroundx_'+p];if(!r){warn.push('skill package missing '+p);continue}
    const desc=ws(str(r,'DESC')),i=desc.indexOf('You start the game');
    const listed=desc.slice(i).replace(/.*skills: /,'').replace(/\.$/,'').split(/, | and /);
    const st=Object.values(pst).find(m=>key(m)===listed.slice().sort().join());if(!st){warn.push('skill package stage unmatched '+p);continue}
    BGS.push({n:str(r,'FULL'),q:desc.slice(0,i).trim(),g:desc.slice(i),m:st,p:[],k:1})}}
// attribute descriptions from the Training perks
const ATD={};for(const o of P){const m=o.fin[0].name.match(/^(\w+) Training$/);if(m)ATD[m[1][0]]=ws(o.fin[0].desc)}
// Perk names used by planner builds saved before the data came from the plugin -> current names
const ALIAS={"Frigid Blight":"Frozen Blight","Combat Capitalist":"Combat CAPitalist","Hit the Deck":"Hit The Deck","Unlicensed Ordinance":"Unlicensed Ordnance","Kaboom Cognoscente":"KABOOM Cognoscente","Strong Deturret":"Strong DeTURRET","Motion Sensors.exe":"Motion_Sensors.exe","Jackpot":"Jackpot!","Exe.cutioner":"EXE.cutioner","Learn by Example":"Learn By Example","(Divine) Dawnbringer":"(-Divine-) Dawnbringer","(Divine) Supercharged":"(-Divine-) Supercharged!","(Divine) Solar Powered":"(-Divine-) Solar Powered","(Divine) Sacred Blessing":"(-Divine-) Sacred Blessing","Suppressing Fire":"Suppressing Fire!","Dragonsbreath Rounds":"Dragon's Breath Rounds","Commonwealth Cowboy":"Commonwealth Cowpoke","Ghoulish":"(-Mutation-) Ghoulish","Contagious Curiosity":"(-Mutation-) Contagious Curiosity","Radioactive Sloth":"(-Mutation-) Radioactive Sloth","Atomic Abomination":"(-Mutation-) Atomic Abomination","Cherchez la Femme":"Cherchez La Femme","Special Delivery":"Special Delivery!","Refined Reactors":"Refined Reactor","Cola Connoisseur":"Cola Aficionado","Soul Drinker":"(-Vampire-) Blood Drinker","Levitation Lord":"(-Vampire-) Levitation Lord","Pitch Black Predator":"(-Vampire-) Pitch Black Predator","Unholy Curse":"(-Vampire-) Unholy Curse","Grand Slam":"Grand Slam!","Pre-War Presence":"Pre-war Presence","Neverending Backstory":"NeverEnding Backstory"};
for(const o in ALIAS)if(!PERKS[ALIAS[o]])warn.push("alias target missing: "+ALIAS[o]);
const DATA={skills:SK,attrs:ATD,sections,perks:PERKS,traits:TRAITS,bgs:BGS,alias:ALIAS};
fs.writeFileSync(__dirname+'/yaedata.json',JSON.stringify(DATA));
console.log('size',JSON.stringify(DATA).length,'perks',Object.keys(PERKS).length,'with LO diff',Object.values(PERKS).filter(p=>p.l).length);
console.log([...new Set(warn)].join('\n'));
console.log(sections.map(s=>s[0]+':'+s[1].length).join(' '));
console.log(JSON.stringify(BGS.slice(0,2)),'\n',JSON.stringify(TRAITS.slice(0,3)));
