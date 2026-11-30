// Minimal FO4 plugin reader
const fs=require('fs'),zlib=require('zlib');
function readPlugin(path){
  const buf=fs.readFileSync(path);
  const recs=[];let header=null;
  function parseRecs(b,off,end,grpStack){
    while(off<end){
      const type=b.toString('latin1',off,off+4),size=b.readUInt32LE(off+4);
      if(type==='GRUP'){
        const label=b.slice(off+8,off+12),gtype=b.readInt32LE(off+12);
        parseRecs(b,off+24,off+size,grpStack.concat([{label:label.toString('latin1'),gtype}]));
        off+=size;continue;
      }
      const flags=b.readUInt32LE(off+8),fid=b.readUInt32LE(off+12);
      let data=b.slice(off+24,off+24+size);
      if(flags&0x40000){try{data=zlib.inflateSync(data.slice(4))}catch(e){data=Buffer.alloc(0)}}
      const r={type,flags,fid,subs:parseSubs(data)};
      if(type==='TES4')header=r;else recs.push(r);
      off+=24+size;
    }
  }
  function parseSubs(d){
    const out=[];let o=0,big=0;
    while(o+6<=d.length){
      const t=d.toString('latin1',o,o+4);let s=d.readUInt16LE(o+4);o+=6;
      if(big){s=big;big=0}
      if(t==='XXXX'){big=d.readUInt32LE(o);o+=s;continue}
      out.push({t,d:d.slice(o,o+s)});o+=s;
    }
    return out;
  }
  parseRecs(buf,0,buf.length,[]);
  const masters=header.subs.filter(s=>s.t==='MAST').map(s=>s.d.toString('latin1').replace(/\0+$/,''));
  return {header,masters,recs,localized:!!(header.flags&0x80),esl:!!(header.flags&0x200)};
}
const z=b=>b.toString('latin1').replace(/\0[\s\S]*$/,'');
const sub=(r,t)=>{const s=r.subs.find(x=>x.t===t);return s?s.d:null};
const subs=(r,t)=>r.subs.filter(x=>x.t===t).map(x=>x.d);
module.exports={readPlugin,z,sub,subs};
