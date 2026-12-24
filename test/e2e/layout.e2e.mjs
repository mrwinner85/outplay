// Every page and main dialog, on seven sizes: no sideways scrolling, no dialog
// longer than the screen, touch targets of at least 24 px (WCAG 2.2), axe rules.
import {suite} from './kit.mjs';
import {readFileSync} from 'node:fs';
const axe=readFileSync(new URL('../../node_modules/axe-core/axe.min.js',import.meta.url),'utf8');
const pages=['oggi','laboratorio','capitoli','andamento','soldi','protezioni','famiglia','aiuto','profilo','riepilogo'];
const dialogs=['personal','relapse','plan','write','urgentbox','paste','shareweek','confirmdelete','lc-collection','refill','barrier:adm','barrier:phone','barrier:pc','barrier:bank','barrier:cards','barrier:ads','barrier:person',...Array.from({length:10},(_,i)=>'lesson:'+i),...Array.from({length:5},(_,i)=>'ex:'+i),'find','impulse','introvideo','journeyopen'];
await suite('layout',async({ok,open,go})=>{
 const one=async(w,h,opt={})=>{
  const p=await open({w,h,state:'rich',bypassCSP:true,reducedMotion:'reduce'}),tag=w+'×'+h+' ';
  const check=async(name,dialog)=>{
   const r=await p.evaluate(()=>{const d=document.querySelector('dialog[open]'),root=d||document,small=[...root.querySelectorAll('button,a[href],input,select,summary')].filter(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width&&c.visibility!=='hidden'&&!e.closest('.sr,p,footer')&&(r.width<24||r.height<24)&&!(e.type==='checkbox'||e.type==='radio')&&!e.classList.contains('skip')}).map(e=>e.outerHTML.slice(0,80));
    return {x:document.documentElement.scrollWidth-innerWidth,dx:d?d.scrollWidth-d.clientWidth:0,dy:d?d.scrollHeight-d.clientHeight:0,open:!!d,small}});
   ok(r.x<=0&&r.dx<=1,tag+name+' overflows sideways '+r.x+'/'+r.dx);if(dialog){ok(r.open,tag+name+' did not open');if(h>=740)ok(r.dy<=1,tag+name+' needs scrolling '+r.dy)}ok(!r.small.length,tag+name+' small targets '+r.small.slice(0,3).join(' '));
   if(opt.axe){const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'],resultTypes:['violations']})).violations.map(x=>x.id+' ('+x.impact+') '+x.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'').slice(0,110)).join(' ; ')));ok(!v.length,tag+name+' axe: '+v.join(' || '))}
  };
  if(opt.axe)await p.addScriptTag({content:axe});
  for(const k of pages){await go(p,k);await p.waitForTimeout(60);await check(k)}
  if(opt.dialogs){await go(p,'oggi');for(const k of dialogs){await p.evaluate(a=>{closeModal();document.querySelectorAll('dialog[open]').forEach(d=>d.close());handler(a)},k);await p.waitForTimeout(90);await check(k,true)}}
  if(opt.dialogs){await p.evaluate(()=>{closeModal();document.querySelectorAll('dialog[open]').forEach(d=>d.close());delete s.urgeLive;s.urges=[];s.pgsi=[];save();handler('table:slot')});await p.waitForTimeout(500);await check('entry check-in',true);await p.evaluate(()=>handler('ck-in-skip'));await p.waitForTimeout(150);await p.evaluate(()=>handler('exitgame'));await p.waitForTimeout(300);await check('exit check-in',true)}
  ok(!p.errors.length,tag+p.errors.slice(0,3).join(' ; '));await p.context().close();
 };
 await Promise.all([one(390,844,{axe:1,dialogs:1}),one(360,800,{dialogs:1}),one(1440,900,{axe:1,dialogs:1}),(async()=>{await one(320,640,{dialogs:1});await one(768,1024);await one(1024,768,{dialogs:1});await one(1920,1080)})()]);
});
