const D=require('./db.js');const {win,hist,ref,ed,str,sub,subs}=D;
const OPS=['==','!=','>','>=','<','<='];
const FN={14:'GetValue',277:'GetBaseValue',448:'HasPerk',80:'GetLevel',130:'GetIsSex',495:'GetPermanentValue',74:'GetGlobalValue'};
function name(k){const r=win[k];if(!r)return k;return str(r,'FULL')||ed(k)}
function conds(r){const i=r.subs.findIndex(s=>s.t==='PRKE');return (i<0?r.subs:r.subs.slice(0,i)).filter(s=>s.t==='CTDA').map(s=>{const d=s.d;const fl=d[0],op=OPS[fl>>5],or=fl&1,glob=fl&4;
  const fn=d.readUInt16LE(8);const p1=d.readUInt32LE(12),p2=d.readUInt32LE(16);let v=glob?('GLOB '+ed(ref(r,d.readUInt32LE(4)))):+d.readFloatLE(4).toFixed(3);
  let a='';if([14,277,495].includes(fn))a=name(ref(r,p1))||'';else if(fn===448)a=name(ref(r,p1));else if(fn===130)a=p1?'Female':'Male';else a=p1.toString(16);
  return {fn:FN[fn]||('fn'+fn),a,op,v,or:!!or}})}
function data(r){const d=sub(r,'DATA');return d?{trait:d[0],level:d[1],ranks:d[2],playable:d[3],hidden:d[4]}:null}
function perkInfo(r){return {edid:ed(r.key),name:str(r,'FULL'),desc:str(r,'DESC'),data:data(r),conds:conds(r),next:sub(r,'NNAM')?ref(r,sub(r,'NNAM').readUInt32LE(0)):null,plugin:r.plugin}}
function chain(k,useOrig){const out=[];const seen=new Set();while(k&&win[k]&&!seen.has(k)){seen.add(k);const r=useOrig?hist[k][0]:win[k];out.push(perkInfo(r));k=out[out.length-1].next;if(k&&(k.endsWith(':000000')))break}return out}
module.exports={conds,data,perkInfo,chain,name};
if(require.main===module){
 const list=subs(D.byEdid['yaePerks'],'LNAM').map(b=>ref(D.byEdid['yaePerks'],b.readUInt32LE(0)));
 const fnc={};const out=[];let sec='SPECIAL';
 for(const k of list){const e=ed(k);if(/^yaeSeparator_/.test(e)){sec=e.replace(/^yaeSeparator_|-+$/g,'');continue}
   const fin=chain(k,false),orig=chain(k,true);out.push({sec,key:k,fin,orig});for(const p of fin)for(const c of p.conds)fnc[c.fn]=(fnc[c.fn]||0)+1}
 require('fs').writeFileSync(__dirname+'/perks.json',JSON.stringify(out,null,1));
 console.log(fnc,out.length);
 const secs={};for(const o of out)secs[o.sec]=(secs[o.sec]||0)+1;console.log(secs);
 for(const o of out.slice(0,3).concat(out.filter(o=>/Fluid|Educated|Evisc/.test(o.fin[0].name))))console.log(JSON.stringify(o.fin,null,0).slice(0,1500));
}
