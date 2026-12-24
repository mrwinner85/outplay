// Presses every visible control on every page and dialog. A press must change
// something a person can see or hear, and must never raise an error.
import {suite} from './kit.mjs';
const all=[['rich',['oggi','laboratorio']],['rich',['capitoli','andamento']],['rich',['soldi','protezioni','riepilogo']],['rich',['profilo','aiuto']],['family',['oggi','famiglia','aiuto','capitoli']]];
await suite('buttons',async({ok,open,go})=>{
 const run=async(role,list)=>{
  const p=await open({state:role});let pressed=0;
  const stub=()=>p.evaluate(()=>{window.__fx=0;window.print=()=>__fx++;HTMLAnchorElement.prototype.click=function(){__fx++};navigator.clipboard.writeText=async()=>{__fx++};Object.defineProperty(navigator,'share',{value:undefined});window.quickExit=quickExit=()=>{__fx++}});
  await stub();
  const snap=()=>p.evaluate(()=>{const d=document.querySelector('dialog[open]');return [location.hash,document.body.innerHTML.length,document.body.innerText.length,d?.innerHTML,document.querySelector('#toast').className+document.querySelector('#toast').textContent,__fx,[...document.querySelectorAll('[aria-pressed],[aria-checked],details')].map(e=>e.getAttribute('aria-pressed')+e.getAttribute('aria-checked')+e.open).join(),scrollY,document.activeElement?.outerHTML?.slice(0,90),JSON.stringify(s).length,document.querySelector('#rail').className].join('|')});
  const base=await p.evaluate(()=>JSON.stringify(s));
  for(const pg of list){
   const reset=async()=>{await p.evaluate(([b,pg])=>{s=JSON.parse(b);document.querySelector('#toast').className='toast';document.querySelector('#rail').classList.remove('open');save();history.replaceState(null,'','#'+pg)},[base,pg]);await p.reload();await stub();await go(p,pg)};await reset();
   const keys=await p.evaluate(()=>[...new Set([...document.querySelectorAll('#main button,#top button,#tabs button,#main summary')].filter(e=>e.offsetParent&&!e.disabled&&e.type!=='submit'&&!e.matches('form button:not([type=button])')).map(e=>e.dataset.act||(e.tagName==='SUMMARY'?'summary:'+e.textContent:'?'+e.textContent)))]);
   for(const k of keys){
    ok(!k.startsWith('?'),pg+': button without an action '+k);if(k.startsWith('?'))continue;
    if(k.startsWith('nav:'+pg)||k==='nav:'+pg)continue;
    await reset();const a=await snap();
    const el=k.startsWith('summary:')?p.locator('#main summary',{hasText:k.slice(8)}).first():p.locator(':is(#main,#top,#tabs) [data-act="'+k.replace(/"/g,'\\"')+'"]:visible').first();
    try{await el.click({timeout:9000,noWaitAfter:true})}catch(e){ok(false,pg+': cannot press '+k+' '+e.message.split('\n').slice(0,14).join(' | '));continue}
    await p.waitForTimeout(60);pressed++;
    let b=await snap();if(a===b){await p.waitForTimeout(500);b=await snap()}
    if(/^(diary|lab|filter|games?)[:-]/.test(k)&&await el.getAttribute('aria-pressed').catch(()=>null)==='true')continue;
    ok(a!==b,pg+': nothing happens on '+k);
    ok(!p.errors.length,pg+': '+k+' → '+p.errors.splice(0).join(' ; '));
    const r=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return d?{o:d.scrollHeight-d.clientHeight,x:d.scrollWidth-d.clientWidth}:{o:0,x:document.documentElement.scrollWidth-innerWidth}});
    ok(r.x<=1,pg+': '+k+' overflows sideways '+r.x);if(r.o>1)ok(false,pg+': dialog of '+k+' needs scrolling '+r.o);
   }
  }
  console.log('  '+role+': '+pressed+' controls pressed');await p.context().close();
 };
 await Promise.all(all.map(a=>run(...a)));
});
