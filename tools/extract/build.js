// Inject yaedata.json into index.html between the yaedata script tags.
const fs=require('fs'),path=require('path');
const page=process.argv[2]||path.join(__dirname,'..','..','index.html');
const dataFile=process.argv[3]||path.join(__dirname,'yaedata.json');
const LS=String.fromCharCode(0x2028),PS=String.fromCharCode(0x2029);
const json=fs.readFileSync(dataFile,'utf8').split('</').join('<\\/').split(LS).join('\\u2028').split(PS).join('\\u2029');
const html=fs.readFileSync(page,'utf8');
const open='<script type="application/json" id="yaedata">';
const i=html.indexOf(open),j=html.indexOf('</script>',i);
if(i<0||j<0)throw new Error('yaedata block not found in '+page);
fs.writeFileSync(page,html.slice(0,i+open.length)+json+html.slice(j));
console.log('wrote',page,(json.length/1024).toFixed(0)+' KB of data');
