'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),O=require('../../src/js/offer.js'),L=require('../../src/js/lines.js'),fs=require('node:fs'),root=__dirname+'/../../';
test('offer: volume and expected loss',()=>{const c=O.cost({deposit:100,bonus:100,times:35,base:'bonus',game:'slot'});A.equal(c.volume,3500);A.equal(c.loss,175);A.equal(O.cost({deposit:100,bonus:100,times:35,base:'both',game:'slot'}).volume,7000)});
test('offer: the simulation agrees with the stated edge',()=>{
 for(const game of ['slot','roulette','live','bar']){const o={deposit:5000,bonus:5000,times:.2,base:'bonus',game,bet:1};// far from ruin, so the mean must match
  let sum=0;for(let k=1;k<=6;k++){sum+=O.simulate(o,400,k).median}const mean=sum/6,exp=10000-O.cost(o).loss;A.ok(Math.abs(mean-exp)<exp*.02,game+' '+mean+' vs '+exp)}
});
test('offer: same seed, same answer',()=>A.deepEqual(O.simulate({deposit:100,bonus:100,times:35,base:'bonus',game:'slot'}),O.simulate({deposit:100,bonus:100,times:35,base:'bonus',game:'slot'})));
test('helpline hours follow Italian time and holidays',()=>{
 A.equal(L.green(new Date('2026-12-22T09:30:00Z')).open,true);A.equal(L.green(new Date('2026-12-22T15:30:00Z')).open,false);
 A.equal(L.green(new Date('2026-12-24T20:00:00Z')).text,'Riapre lunedì 28 alle 10');A.equal(L.works(2027,3,29),false,'Easter Monday');A.equal(L.green(new Date('2026-07-06T08:00:00Z')).open,true,'summer time');
});
test('the published build is the one in src',()=>{
 const v=fs.readFileSync(root+'version.txt','utf8').trim(),h=fs.readFileSync(root+'index.html','utf8');A.ok(h.includes('bundle.js?v='+v));A.ok(fs.readFileSync(root+'sw.js','utf8').includes(v));
});
test('every local file named in the page and bundle exists',()=>{
 const t=['index.html','bundle.js','bundle.css','manifest.webmanifest','sw.js'].map(f=>fs.readFileSync(root+f,'utf8')).join('\n'),miss=new Set();
 for(const m of t.matchAll(/(?:media|art|vendor)\/[\w./-]+\.(?:webp|jpg|png|svg|mp4|mp3|woff2|js)/g))if(!fs.existsSync(root+m[0]))miss.add(m[0]);
 A.deepEqual([...miss],[]);
});
test('no third-party address is ever contacted by the code',()=>{
 const t=fs.readFileSync(root+'bundle.js','utf8');A.ok(!/(?:fetch|import|importScripts)\(["'`]https?:/.test(t));A.ok(!/cdn\.|googletag|analytics\.js|facebook\.net/.test(t));
});
test('copy: words the brand does not use',()=>{const t=fs.readFileSync(root+'bundle.js','utf8');for(const w of ['rigirat','ludopatic','Aurora Zero'])A.ok(!t.includes(w),w)});
