const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'..');
function createServer(){return http.createServer((req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');let p=decodeURIComponent(url.pathname);
 if(p==='/favicon.ico'){res.writeHead(204);res.end();return;} if(p==='/audio.js')p='/build/audio.js';
 if(p==='/')p='/tests/preview.html';
 const f=path.resolve(ROOT,'.'+p);if(!f.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return;}
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end('Not found');return;}
 const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.sb3':'application/octet-stream','.json':'application/json','.png':'image/png'}[path.extname(f)]||'application/octet-stream';
 res.setHeader('Content-Type',type);fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(500);res.end(e.message);}
 });}
module.exports={createServer};
if(require.main===module){const server=createServer();server.listen(8311,'127.0.0.1',()=>console.log('Local Scratch preview: http://127.0.0.1:8311'));} 


