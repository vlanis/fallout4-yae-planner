// Minimal static server for local preview: node tools/serve.js [port]
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),port=+process.argv[2]||8080;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.md':'text/plain; charset=utf-8','.css':'text/css'};
http.createServer((req,res)=>{
  let p=decodeURIComponent(req.url.split('?')[0].split('#')[0]);if(p==='/')p='/index.html';
  const f=path.join(root,path.normalize(p));
  if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end('Not found')}
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(f).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log(`Serving ${root} at http://localhost:${port}`));
