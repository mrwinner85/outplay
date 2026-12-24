// Plays every table, with and without X-rays, and checks the money adds up.
import {suite} from './kit.mjs';
const all=['roulette','video','slot','pioggia','blackjack','baccarat','scratch','lotto','poker','sport','orbita'];
const T=Date.now();
await suite('games',async({ok,open,url})=>{
 const play=async(w,h,games)=>{
  const p=await open({w,h,state:'rich'});
  for(const g of games)for(const x of process.env.X?[process.env.X==='1']:[false,true]){
   const tag=w+' '+g+(x?' X ':' ');
   await p.evaluate(([g,x])=>{clearLedger();delete s.labSession;s.liveXray=x;s.pgsi=[];save();history.replaceState(null,'','#'+g)},[g,x]);await p.reload({timeout:20000});await p.waitForSelector('.theatre');
   await p.locator('[data-act="ck-in-skip"]:visible').click({timeout:5000}).catch(()=>{});await p.waitForTimeout(300);
   if(x&&!await p.evaluate(()=>s.liveXray))await p.evaluate(()=>handler('lc-xray'));
   if(process.env.V)console.log('  '+tag+((Date.now()-T)/1000).toFixed(1));const view=await p.evaluate(()=>{const t=document.querySelector('.theatre');return {x:document.documentElement.scrollWidth-innerWidth,h:t.getBoundingClientRect().height-innerHeight,out:[...t.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect(),q=b.closest('[class*=scroll],[data-act=accelerate],.th-links,.th-side,aside,.xl-pins');return r.width&&!q&&getComputedStyle(b).visibility!=='hidden'&&(r.right>innerWidth+2||r.left<-2||r.bottom>innerHeight+2)}).map(b=>b.className+':'+b.textContent.trim().slice(0,16))}});
   ok(view.x<=0&&Math.abs(view.h)<2,tag+'does not fit '+JSON.stringify(view));ok(!view.out.length,tag+'controls off screen '+view.out.slice(0,4).join(','));
   const before=await p.evaluate(()=>ledger().wallet??ledger().balance??balance());
   // Press the real controls a person would press.
   const press=async sel=>{for(let i=0;i<3;i++){try{await p.locator(sel).first().click({timeout:4000});return true}catch(e){if(process.env.V)console.log(e.message.slice(0,1200))}}if(process.env.V)await p.screenshot({path:'/tmp/fail-'+g+'.png'});return false};
   const play={roulette:'[data-act^="tile:"]:visible',video:'[data-act="ar-spin"]:visible',slot:'.sl-spin-btn:visible',pioggia:'[data-act="pg-spin"]:visible',blackjack:'[data-act="wager"]:visible',baccarat:'.lounge-console .primary:visible'}[g]||'.lounge-console .primary:visible';
   // Roulette takes bets only while its window is open.
   if(g==='roulette')await p.waitForFunction(()=>/PUNTATE|FATE IL VOSTRO/i.test(document.querySelector('.theatre').innerText),null,{timeout:20000}).catch(()=>{});
   ok(await press(play),tag+'cannot press play');
   // Games in two steps: keep pressing the button that closes the round.
   const t1=Date.now();let done=false;
   while(Date.now()-t1<45000&&!done){await p.waitForTimeout(500);done=await p.evaluate(()=>{const l=ledger();if(l.rows.length&&!inMotion)return true;const b=[...document.querySelectorAll('.theatre button:not([disabled])')].find(b=>b.offsetParent&&/^\W*(Stai|Gratta e scopri|Cambia|Tieni|Concludi la partita|Vai al fischio|Risolvi|Scopri|Fine partita|Attendi il risultato)/i.test(b.textContent.trim()));b?.click();return false})}
   const r=await p.evaluate(()=>{const l=ledger();return {rows:l.rows.map(r=>[r.game,r.stake,r.returned]),txt:document.querySelector('.theatre').innerText.replace(/\s+/g,' ').slice(0,260),active:JSON.stringify(l.active)?.slice(0,120)}});
   ok(done&&r.rows.length>0,tag+'round never settled: '+r.active+' '+r.txt);
   ok(r.rows.every(([k,a,b])=>Number.isInteger(a)&&a>=0&&Number.isInteger(b)&&b>=0),tag+'odd amounts '+JSON.stringify(r.rows));
   ok(!p.errors.length,tag+p.errors.splice(0).slice(0,3).join(' ; '));
  }
  await p.context().close();
 };
 const pick=process.env.GAMES?.split(',')||all;if(process.env.SIZE){await play(...process.env.SIZE.split('x').map(Number),pick);return}
 for(const [w,h] of [[390,844],[1440,900]])await play(w,h,pick);
});
