// Load YAE and its dependents, resolve overrides by load order
const fs=require('fs');const {readPlugin,z,sub,subs}=require('./esp.js');
const {lo,loc}=JSON.parse(fs.readFileSync(__dirname+'/loc.json','utf8'));
const NAMES=['You Are Exceptional.esp','YAE_Munitions_Patch.esp','YAE - Damage Nerf Patch.esp','YAE + PBT Compatibility Patch.esp','LoreOutWeaponChanges.esp','LoreOutItemChanges.esp','LoreOutNPCs.esp','LoreOutArmorChanges.esp','LoreOutPerks.esp','M8r Complex Sorter.esp','M8r Complex Sorter-part2.esp'];
const order=NAMES.slice().sort((a,b)=>lo.indexOf(a)-lo.indexOf(b));
const win={},hist={};// key -> {rec,plugin}
const plugins={};
for(const n of order){const p=readPlugin(loc[n.toLowerCase()]);p.name=n;plugins[n]=p;
  for(const r of p.recs){const k=key(p,r.fid);r.key=k;r.plugin=n;(hist[k]=hist[k]||[]).push(r);win[k]=r}}
function key(p,fid){const i=fid>>>24;const m=i<p.masters.length?p.masters[i]:p.name;return m+':'+(fid&0xFFFFFF).toString(16).toUpperCase().padStart(6,'0')}
function ref(r,fid){if(!fid)return null;return key(plugins[r.plugin],fid)}
const byEdid={};for(const k in win){const e=sub(win[k],'EDID');if(e)byEdid[z(e)]=win[k]}
const ed=k=>{const r=win[k];return r?z(sub(r,'EDID')||Buffer.from('?')):k};
const str=(r,t)=>{const s=sub(r,t);return s?s.toString('utf8').replace(/\0[\s\S]*$/,''):''};
module.exports={win,hist,plugins,order,ref,byEdid,ed,str,z,sub,subs,key};
