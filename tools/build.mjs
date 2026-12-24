// Builds the deployable site from src/ into the repository root.
// npm run build
import {readFileSync as rd,writeFileSync as wr,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {deflateRawSync,crc32} from 'node:zlib';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import * as esbuild from 'esbuild';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');process.chdir(root);
const {css,js,worker}=JSON.parse(rd('tools/order.json','utf8')),hash=t=>createHash('sha256').update(t).digest('hex').slice(0,10);
// Every source must be listed, so a new file cannot be left out by accident.
for(const [dir,names] of [['src/css',css],['src/js',[...js,...worker,'storage']]])for(const f of readdirSync(dir))if(!names.includes(f.replace(/\.\w+$/,'')))throw Error(dir+'/'+f+' is not in tools/order.json');
// Scripts share one global scope: join them, minify, keep top-level names.
const min=async(code,loader)=>(await esbuild.transform(code,{loader,minify:true,target:loader==='js'?'es2021':['chrome105','safari16','firefox115'],legalComments:'none',charset:'utf8'})).code;
const join=n=>n.map(k=>rd('src/js/'+k+'.js','utf8').replace(/^\s*'use strict';/,'')).join('\n;\n');
const bundle=await min("'use strict';\n"+join(js),'js'),work=await min("'use strict';\n"+join(worker),'js'),shim=await min(rd('src/js/storage.js','utf8'),'js');
// Older sheets sit in a layer: ds.css, outside it, always wins.
const old=css.filter(k=>k!=='ds'&&k!=='rooms').map(k=>rd('src/css/'+k+'.css','utf8')).join('\n');
const style=await min('@layer legacy{\n'+old+'\n}\n'+rd('src/css/ds.css','utf8')+'\n'+rd('src/css/rooms.css','utf8'),'css');
wr('bundle.js',bundle);wr('experiment-worker.js',work);wr('bundle.css',style);wr('storage.js',shim);
const require=createRequire(import.meta.url),landing=require('../src/js/landing.js').html();
const v=hash(bundle+style+work+landing+rd('src/index.html','utf8')+rd('src/sw.js','utf8'));
const page=rd('src/index.html','utf8').replaceAll('%V%',v).replace('%LANDING%',()=>landing);
wr('index.html',page);wr('version.txt',v+'\n');wr('sw.js',rd('src/sw.js','utf8').replaceAll('%V%',v));
// Browser extension, zipped without extra dependencies.
const files=Object.fromEntries(readdirSync('src/estensione').map(f=>['outplay-blocco/'+f,rd('src/estensione/'+f)]));
const m=JSON.parse(files['outplay-blocco/manifest.json']);m.host_permissions=require('../src/estensione/domini.js').map(d=>'*://*.'+d+'/*');files['outplay-blocco/manifest.json']=Buffer.from(JSON.stringify(m,null,1));
files['outplay-blocco/icona.png']=rd('outplay-192.png');files['outplay-blocco/archivo.woff2']=rd('media/archivo.woff2');
const parts=[],dir=[];let at=0;
for(const [name,data] of Object.entries(files).sort()){
 const n=Buffer.from(name),z=deflateRawSync(data,{level:9}),h=Buffer.alloc(30),c=Buffer.alloc(46),crc=crc32(data);
 h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(8,8);h.writeUInt16LE(0x5a21,12);h.writeUInt32LE(crc,14);h.writeUInt32LE(z.length,18);h.writeUInt32LE(data.length,22);h.writeUInt16LE(n.length,26);
 c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(8,10);c.writeUInt16LE(0x5a21,14);c.writeUInt32LE(crc,16);c.writeUInt32LE(z.length,20);c.writeUInt32LE(data.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(at,42);
 parts.push(h,n,z);dir.push(c,n);at+=30+n.length+z.length;
}
const cd=Buffer.concat(dir),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(dir.length/2,8);end.writeUInt16LE(dir.length/2,10);end.writeUInt32LE(cd.length,12);end.writeUInt32LE(at,16);
wr('outplay-blocco.zip',Buffer.concat([...parts,cd,end]));
const kb=f=>(rd(f).length/1024).toFixed(0)+' KB';
console.log('build',v,'| bundle.js',kb('bundle.js'),'| bundle.css',kb('bundle.css'),'| index.html',kb('index.html'),'| zip',kb('outplay-blocco.zip'));
