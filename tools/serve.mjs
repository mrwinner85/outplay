// Static server for local use and tests. Sends the same headers as firebase.json
// and hides the folders that Firebase does not publish.
import {createServer} from 'node:http';
import {readFileSync,statSync,createReadStream} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(new URL('..',import.meta.url))),{headers}=JSON.parse(readFileSync(root+'/firebase.json','utf8')).hosting[0];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.mp4':'video/mp4','.mp3':'audio/mpeg','.zip':'application/zip','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const glob=g=>new RegExp('^'+g.replace(/\*\*\/|\*\*|\*|@\(([^)]+)\)|\./g,(m,alt)=>m==='**/'?'(?:.*/)?':m==='**'?'.*':m==='*'?'[^/]*':m==='.'?'\\.':'(?:'+alt+')')+'$');
const rules=headers.map(h=>[glob(h.source),h.headers]);
export function serve(port=0){
 const server=createServer((q,r)=>{
  const path=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\//,'')||'index.html',file=resolve(root,path);
  if(!file.startsWith(root+sep)||/^(src|test|tools|docs|node_modules|\.)/.test(path)){r.writeHead(404).end();return}
  let st;try{st=statSync(file);if(!st.isFile())throw 0}catch{r.writeHead(404).end();return}
  const h={'Content-Type':types[extname(file)]||'application/octet-stream','Accept-Ranges':'bytes'};for(const [rx,list] of rules)if(rx.test(path))for(const {key,value} of list)if(key!=='Strict-Transport-Security')h[key]=value;
  const m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
  if(m){const a=+m[1],b=m[2]?Math.min(+m[2],st.size-1):st.size-1;if(a>b){r.writeHead(416).end();return}r.writeHead(206,{...h,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Content-Length':b-a+1});createReadStream(file,{start:a,end:b}).pipe(r);return}
  r.writeHead(200,{...h,'Content-Length':st.size});createReadStream(file).pipe(r);
 });
 return new Promise(ok=>server.listen(port,'127.0.0.1',()=>ok({server,url:'http://localhost:'+server.address().port+'/'})));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const {url}=await serve(+process.env.PORT||8080);console.log(url)}
