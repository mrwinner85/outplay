// Shared helpers. Every suite gets its own browser, server and storage.
import {createRequire} from 'node:module';
import {serve} from '../../tools/serve.mjs';
const require=createRequire(import.meta.url);
export const {chromium}=require('playwright');
export async function suite(name,fn){
 const {server,url}=await serve(),browser=await chromium.launch(),fails=[];let n=0;
 const ok=(c,msg)=>{n++;if(!c){fails.push(msg);console.log('  ✗ '+msg)}};
 const open=async(o={})=>{
  const {w=390,h=844,offline=false,state,...rest}=o,ctx=await browser.newContext({viewport:{width:w,height:h},locale:'it-IT',timezoneId:'Europe/Rome',isMobile:w<700,hasTouch:w<1000,serviceWorkers:offline?'allow':'block',acceptDownloads:true,...rest}),p=await ctx.newPage();
  p.setDefaultTimeout(6000);p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errors.push(m.text())});p.on('response',r=>{if(r.status()>=400)p.errors.push(r.status()+' '+r.url())});
  p.on('request',r=>{if(!r.url().startsWith(url)&&!/^(data|blob):/.test(r.url())&&!r.url().includes('google.com'))p.errors.push('external '+r.url())});
  await p.goto(url);await p.waitForFunction(()=>typeof s==='object'&&!!document.querySelector('#rail').children.length);
  if(state!=='new')await seed(p,state);
  return p;
 };
 const go=async(p,hash)=>{await p.evaluate(h=>{closeModal();document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(location.hash==='#'+h){page=h;draw()}else location.hash=h},hash);await p.waitForTimeout(80)};
 const t0=Date.now();
 try{await fn({ok,open,go,url,browser})}catch(e){fails.push('crash: '+e.message);console.log('  ✗ crash: '+e.stack.split('\n').slice(0,6).join('\n    '))}
 await browser.close();server.close();server.closeAllConnections?.();
 console.log((fails.length?'FAIL ':'ok   ')+name+': '+(n-fails.length)+'/'+n+' checks, '+((Date.now()-t0)/1000).toFixed(1)+'s');process.exit(fails.length?1:0);
}
export async function seed(p,kind='rich'){
 await p.evaluate(kind=>{
  const D=n=>Insights.shift(day(),-n);clearInterval(window.__none);s=initial();s.adult=true;s.introduced=true;s.role=kind==='family'?'family':'player';s.guideSeen=Object.fromEntries(['slot','video','roulette','blackjack','baccarat','scratch','poker','lotto','sport','orbita','pioggia'].map(k=>[k,1]));s.liveTour={skip:true};s.nickname='Prova';s.monthly=300;
  s.journey={version:1,rev:2,complete:true,active:false,answers:{role:s.role,goal:'stop',spend:'250',games:['roulette'],game:'roulette',weight:'worry'},signals:['evening'],step:6,pledged:Date.now()};s.journeyCard={answers:s.journey.answers,signals:['evening'],pledged:Date.now()};
  if(kind==='rich'){s.checks={};for(let i=2;i<27;i++)s.checks[D(i)]=[5,14].includes(i)?'played':'free';s.urges=[0,1,2,3,4].map(i=>({id:'u'+i,at:new Date(D(i*3+1)+'T21:10').getTime(),closed:new Date(D(i*3+1)+'T21:20').getTime(),outcome:i===3?'played':'passed',start:8,end:i===3?9:3,trigger:'Noia',points:[{m:0,v:8},{m:5,v:4},{m:9,v:i===3?9:3}]}));s.safety={next:'Esco a camminare',why:'Per i miei figli',contact:'Sara',phone:'333 1234567'};s.barriers={adm:Date.now()};s.goal={name:'Una settimana al mare',price:900};s.debts=[{title:'Un amico',amount:200,rank:1}];s.entries=[{at:Date.now()-1e6,type:'note',title:'Un pensiero',note:'Oggi la voglia è arrivata dopo cena.'}];s.pgsi=[{at:Date.now()-40*864e5,score:9}];s.lessons={0:1};s.statement={monthly:420,months:{'2026-11':{out:500,back:80,n:4}},hours:null}}
  save();page='oggi';location.hash='oggi';draw();
 },kind);await p.waitForTimeout(60);
}
