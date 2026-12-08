'use strict';
// OUTPLAY Pioggia d'Oro, presented like a modern "pay anywhere" video slot:
// symbols drop into a 6x5 grid, winning groups burst and new symbols tumble
// in, multiplier orbs, free spins with a growing multiplier, bonus buy.
// A round is a timeline of frames with absolute times, so any redraw resumes it.
const PioggiaRoom=(()=>{
 const BETS=[20,40,60,100,200,400,1000,2000,5000,10000],AUTO=[10,25,50,100,Infinity];
 const fmt=new Intl.NumberFormat('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const ch=c=>fmt.format(c/100);
 const xr=()=>s.labSession?.studioPhase==='xray';
 const P=Pioggia,{COLS,ROWS,N}=P;
 const plans=new Map(),shown=new Set();
 let busyUntil=0,auto=0,autoTimer=0,tick=0,current=null,lastSettled='',celebrateUntil=0,lastSound='';
 const selected=()=>BETS.includes(s.pioggiaUnit)?s.pioggiaUnit:100;

 const defs='<svg class="pg-defs" aria-hidden="true" width="0" height="0"><defs>'+
  [['a','#dff6ff','#3fb2ff','#0b3fa8'],['b','#e3ffd9','#35c95a','#0a6b2a'],['c','#f6e2ff','#b05cf0','#4a148c'],['d','#ffe0e0','#f0364a','#7d0a1c'],['g','#fff6c4','#f2c14a','#96600c']].map(([id,a,b,c])=>'<linearGradient id="pg-'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".45" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')+
  '<radialGradient id="pg-sun" cx="50%" cy="50%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#ff7a00"/></radialGradient>'+
  '<radialGradient id="pg-orb" cx="38%" cy="30%"><stop offset="0" stop-color="#eaffff"/><stop offset=".4" stop-color="#3fe0d0"/><stop offset="1" stop-color="#065a6e"/></radialGradient>'+
  '<symbol id="pg-s0" viewBox="0 0 100 100"><path d="M50 8C66 30 82 46 82 62a32 32 0 0 1-64 0C18 46 34 30 50 8z" fill="url(#pg-a)" stroke="#062a78" stroke-width="3"/><path d="M50 22c8 14 20 26 20 40M36 50c-4 6-6 10-6 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".65"/></symbol>'+
  '<symbol id="pg-s1" viewBox="0 0 100 100"><path d="M26 14h48l18 22-42 52L8 36z" fill="url(#pg-b)" stroke="#07461c" stroke-width="3"/><path d="M8 36h84M26 14l10 22 14-22 14 22 10-22M36 36l14 52 14-52" fill="none" stroke="#eaffea" stroke-width="1.8" opacity=".75"/></symbol>'+
  '<symbol id="pg-s2" viewBox="0 0 100 100"><path d="M50 8l36 21v42L50 92 14 71V29z" fill="url(#pg-c)" stroke="#2f0a5e" stroke-width="3"/><path d="M50 8v84M14 29l72 42M86 29L14 71" fill="none" stroke="#f6e2ff" stroke-width="1.6" opacity=".6"/><path d="M30 26l-8 8" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></symbol>'+
  '<symbol id="pg-s3" viewBox="0 0 100 100"><path d="M50 90C20 66 8 50 8 34a22 22 0 0 1 42-9 22 22 0 0 1 42 9c0 16-12 32-42 56z" fill="url(#pg-d)" stroke="#5a0612" stroke-width="3"/><path d="M24 26c-6 4-8 10-7 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></symbol>'+
  '<symbol id="pg-s4" viewBox="0 0 100 100"><circle cx="50" cy="60" r="28" fill="none" stroke="url(#pg-g)" stroke-width="11"/><circle cx="50" cy="60" r="28" fill="none" stroke="#7a4d06" stroke-width="1.5" opacity=".6"/><path d="M38 28l12-18 12 18-12 10z" fill="url(#pg-d)" stroke="#5a0612" stroke-width="2.5"/></symbol>'+
  '<symbol id="pg-s5" viewBox="0 0 100 100"><path d="M22 10h56v8c0 16-14 24-22 32 8 8 22 16 22 32v8H22v-8c0-16 14-24 22-32-8-8-22-16-22-32z" fill="url(#pg-a)" stroke="#7a4d06" stroke-width="3" opacity=".9"/><path d="M34 80c4-10 12-14 16-22 4 8 12 12 16 22z" fill="url(#pg-g)"/><rect x="16" y="6" width="68" height="9" rx="3" fill="url(#pg-g)" stroke="#7a4d06" stroke-width="2"/><rect x="16" y="85" width="68" height="9" rx="3" fill="url(#pg-g)" stroke="#7a4d06" stroke-width="2"/></symbol>'+
  '<symbol id="pg-s6" viewBox="0 0 100 100"><path d="M18 12h64c0 28-10 42-26 46v18h14v12H30V76h14V58C28 54 18 40 18 12z" fill="url(#pg-g)" stroke="#7a4d06" stroke-width="3"/><path d="M30 20c0 16 4 24 10 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><circle cx="50" cy="30" r="7" fill="url(#pg-c)" stroke="#2f0a5e" stroke-width="2"/></symbol>'+
  '<symbol id="pg-s7" viewBox="0 0 100 100"><path d="M10 78l-4-46 22 18 22-34 22 34 22-18-4 46z" fill="url(#pg-g)" stroke="#7a4d06" stroke-width="3"/><rect x="10" y="78" width="80" height="12" rx="4" fill="url(#pg-g)" stroke="#7a4d06" stroke-width="3"/><circle cx="50" cy="60" r="7" fill="url(#pg-d)" stroke="#5a0612" stroke-width="2"/><circle cx="28" cy="64" r="5" fill="url(#pg-a)" stroke="#062a78" stroke-width="2"/><circle cx="72" cy="64" r="5" fill="url(#pg-b)" stroke="#07461c" stroke-width="2"/></symbol>'+
  '<symbol id="pg-s8" viewBox="0 0 100 100"><g stroke="#ffb400" stroke-width="6" stroke-linecap="round">'+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return '<path d="M'+(50+31*Math.cos(a)).toFixed(1)+' '+(50+31*Math.sin(a)).toFixed(1)+'L'+(50+(i%2?40:46)*Math.cos(a)).toFixed(1)+' '+(50+(i%2?40:46)*Math.sin(a)).toFixed(1)+'"/>'}).join('')+'</g><circle cx="50" cy="50" r="27" fill="url(#pg-sun)" stroke="#b85a00" stroke-width="3"/><text x="50" y="58" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="19" fill="#7a2b00">BONUS</text></symbol>'+
  '<symbol id="pg-s9" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="url(#pg-orb)" stroke="#bafcff" stroke-width="3"/><ellipse cx="38" cy="30" rx="13" ry="7" fill="#fff" opacity=".55" transform="rotate(-25 38 30)"/></symbol>'+
  '</defs></svg>';
 const cell=(c,cls,style)=>{const k=P.sym(c);return '<span class="pg-cell pg-k'+k+(cls?' '+cls:'')+'"'+(style?' style="'+style+'"':'')+'><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#pg-s'+k+'"/></svg>'+(k===P.ORB?'<b>×'+c.v+'</b>':'')+'</span>'};

 // ----- timeline -----
 function frames(sp,t,fast,free){
  const out=[],T=fast?{drop:650,show:620,pop:260,fall:430,orbs:760}:{drop:900,show:780,pop:300,fall:500,orbs:860};
  let sum=0;
  out.push({kind:'drop',t0:t,t1:t+=T.drop,grid:sp.steps[0].grid,free,sum});
  sp.steps.forEach((st,i)=>{
   if(!st.wins.length)return;
   const add=st.wins.reduce((a,w)=>a+w.pay,0);
   out.push({kind:'show',t0:t,t1:t+=T.show,grid:st.grid,wins:st.wins,free,sum,add});sum+=add;
   out.push({kind:'pop',t0:t,t1:t+=T.pop,grid:st.grid,wins:st.wins,free,sum});
   out.push({kind:'fall',t0:t,t1:t+=T.fall,grid:sp.steps[i+1].grid,fall:st.fall,free,sum});
  });
  const last=sp.steps.at(-1).grid;
  if(sp.win&&sp.mult)out.push({kind:'orbs',t0:t,t1:t+=T.orbs,grid:last,free,sum,mult:sp.mult,applied:sp.applied,total:sp.total});
  return {out,t,grid:last};
 }
 function build(row,start){
  const res=P.play(row.seed,{buy:row.buy});let t=start,fr=[],grid=null;
  if(res.base){const f=frames(res.base,t,false,null);fr=f.out;t=f.t;grid=f.grid;
   if(res.free){fr.push({kind:'banner',label:'trigger',t0:t,t1:t+=2300,grid,scat:res.base.scat});}}
  if(res.free){
   fr.push({kind:'banner',label:'intro',t0:t,t1:t+=2800,grid:grid||res.free[0].steps[0].grid,n:P.FREE,bought:row.buy});
   let bank=0,acc=0,left=P.FREE;
   res.free.forEach((sp,i)=>{
    left--;const f=frames(sp,t,true,i);
    for(const x of f.out){x.bank=bank;x.acc=acc;x.left=left;x.idx=i}
    fr.push(...f.out);t=f.t;grid=f.grid;
    if(sp.applied)acc=sp.applied;
    if(sp.retrig){left+=P.RETRIG;fr.push({kind:'banner',label:'retrig',t0:t,t1:t+=1300,grid,free:i,bank,acc,left,idx:i})}
    if(sp.total){bank+=sp.total;fr.push({kind:'banner',label:'fwin',t0:t,t1:t+=900,grid,free:i,win:sp.total,bank,acc,left,idx:i})}
    else t+=180;
   });
   fr.push({kind:'banner',label:'ftotal',t0:t,t1:t+=3000,grid,total:bank,spins:res.free.length});
  }
  return {frames:fr,start,end:t,res,grid};
 }
 const planOf=row=>{if(!plans.has(row.id)){if(plans.size>6)plans.delete(plans.keys().next().value);plans.set(row.id,null)}return plans.get(row.id)};
 function begin(row){const plan=build(row,performance.now()+60);plan.row=row;plans.set(row.id,plan);busyUntil=plan.end;current=plan;lastSettled=row.id;return Math.round(plan.end-performance.now())+150}
 function end(){current=null}
 const frameAt=(plan,now)=>plan.frames.find(f=>now<f.t1)||plan.frames.at(-1);

 function gridHtml(f,now){
  const age=f?Math.round(now-f.t0):0,hit=f?.wins?new Set(f.wins.map(w=>w.sym)):null;
  const g=f?f.grid:idleGrid;
  let h='';
  for(let c=0;c<COLS;c++){h+='<div class="pg-col">';
   for(let r=0;r<ROWS;r++){const i=c*ROWS+r,v=g[i],k=P.sym(v);let cls='',st='';
    if(f?.kind==='drop'){cls='pg-in';st='animation-delay:'+(c*55+(ROWS-1-r)*28-age)+'ms'}
    else if(f?.kind==='show'&&hit.has(k)){cls='pg-hit';st='animation-delay:'+(-age)+'ms'}
    else if(f?.kind==='pop'&&hit.has(k)){cls='pg-pop';st='animation-delay:'+(-age)+'ms'}
    else if(f?.kind==='fall'&&f.fall[i]){cls='pg-fall';st='--dy:'+f.fall[i]+';animation-delay:'+(c*30-age)+'ms'}
    else if(f?.kind==='orbs'&&k===P.ORB){cls='pg-orbfly';st='animation-delay:'+(-age)+'ms'}
    else if(f?.kind==='banner'&&f.label==='trigger'&&k===P.SCAT){cls='pg-scat-on';st='animation-delay:'+(-age)+'ms'}
    h+=cell(v,cls,st)}
   h+='</div>'}
  return h;
 }
 const idleGrid=[0,4,2,6,1, 3,1,7,0,5, 2,8,0,3,4, 5,0,1,2,6, 1,3,4,0,2, 7,2,5,1,3];
 const pctTxt=n=>(100*n).toLocaleString('it-IT',{maximumFractionDigits:1})+'%';
 function render(l){
  const rows=l.rows.filter(r=>r.game==='pioggia'&&r.date===day()),last=rows.at(-1);
  const unit=selected(),x=xr(),now=performance.now();
  const spinning=inMotion&&page==='pioggia'&&!!current;
  const avail=balance(l)-(spinning?current.row.returned:0);
  const plan=spinning?current:null,f=plan?frameAt(plan,now):null;
  const settled=!spinning&&last?last:null;
  const fresh=settled&&settled.id===lastSettled&&!shown.has(settled.id);
  const note=t=>x?'<em>'+t+'</em>':'';
  let banner='',hud='',fx='',shake='',tag='';
  const u=spinning?current.row.unit:unit;
  if(f){
   const inFree=f.idx!=null||(f.kind==='banner'&&(f.label==='intro'));
   if(f.idx!=null)hud='<div class="sl-hud pg-hud"><span>Giri gratis <b>'+(f.idx+1)+'</b> · restano <b>'+f.left+'</b></span><span>Moltiplicatore <b>×'+(f.acc||1)+'</b></span><span>Bonus <b>'+ch(Math.round(f.bank*u))+'</b></span></div>';
   if(f.kind==='show')tag='<div class="pg-tag" role="status">'+f.wins.map(w=>'<span>'+w.count+'× '+P.NAMES[w.sym]+' <b>+'+ch(Math.round(w.pay*u))+'</b></span>').join('')+'</div>';
   else if((f.kind==='pop'||f.kind==='fall')&&f.sum)tag='<div class="pg-tag pg-tag-sum" role="status"><span>Cascata <b>'+ch(Math.round(f.sum*u))+'</b></span></div>';
   else if(f.kind==='orbs')tag='<div class="pg-tag pg-tag-mult" role="status"><span>'+ch(Math.round(f.sum*u))+' <i>×'+(f.applied||f.mult)+'</i> = <b>'+ch(Math.round(f.total*u))+'</b></span></div>';
   if(f.kind==='banner'){
    if(f.label==='trigger')banner='<div class="sl-feature pg-feature pg-f-trigger" role="status"><small>'+f.scat+' Soli</small><b>Bonus!</b>'+note('Esce in media 1 volta ogni 316 giri. Il suo valore medio è già dentro il margine del '+pctTxt(P.RATE)+': lo paghi un po’ a ogni giro.')+'</div>';
    else if(f.label==='intro')banner='<div class="sl-feature pg-feature pg-f-intro" role="status"><small>'+(f.bought?'Bonus acquistato':'Hai vinto')+'</small><b>'+f.n+' giri gratis</b><span>Il moltiplicatore cresce a ogni sfera</span>'+note(f.bought?'Hai pagato '+ch(P.BUY*u)+' per questi giri. Due volte su tre rendono meno di quanto sono costati.':'«Gratis» è una parola di vetrina: questi giri li hai finanziati con le puntate di prima.')+'</div>';
    else if(f.label==='retrig')banner='<div class="sl-fwin pg-fwin pg-retrig" role="status">+'+P.RETRIG+' giri</div>';
    else if(f.label==='fwin')banner='<div class="sl-fwin pg-fwin" role="status">+'+ch(Math.round(f.win*u))+'</div>';
    else if(f.label==='ftotal')banner='<div class="sl-feature pg-feature pg-f-total" role="status"><small>Bonus concluso · '+f.spins+' giri</small><b>'+ch(Math.round(f.total*u))+'</b>'+note(current?.row?.buy?'Costo del bonus: '+ch(P.BUY*u)+'. Risultato vero: '+(f.total>=P.BUY?'+':'−')+ch(Math.abs(Math.round((f.total-P.BUY)*u)))+'.':'Un bonus raro non cambia la media: su ogni euro puntato la slot trattiene '+pctTxt(P.RATE)+', bonus inclusi.')+'</div>';
    if(!x&&typeof SlotFx!=='undefined'){const kind={trigger:'bonus',intro:'intro',fwin:'fwin',ftotal:f.total>=100?'epic':f.total>=40?'mega':'big'}[f.label];if(kind){fx=SlotFx.overlay(kind,now-f.t0);if(f.label==='trigger'||f.label==='ftotal')shake=' sl-shake'}}
   }
   if(inFree&&!x&&typeof SlotFx!=='undefined')fx+='';
  }else if(settled&&settled.returned>0&&!settled.bonus){
   const disguised=settled.returned<settled.stake,tier=typeof SlotFx!=='undefined'?SlotFx.tier(settled.returned,settled.stake):'';
   if(fresh&&!x&&typeof SlotFx!=='undefined'){fx=SlotFx.overlay(tier||'win');if(tier)shake=' sl-shake'}
   banner=x&&disguised?'<div class="sl-win pg-win pg-truth" role="status"><small><s>Vincita '+ch(settled.returned)+'</s></small><b>−'+ch(settled.stake-settled.returned)+'</b><em>Hai puntato '+ch(settled.stake)+', ne sono tornati '+ch(settled.returned)+'</em></div>':
    '<div class="sl-win pg-win'+(fresh?' sl-win-fresh pg-win-fresh':'')+(tier?' sl-big pg-big sl-tier-'+tier:'')+'" role="status"><small>'+(tier?SlotFx.tierName[tier]:'Vincita')+'</small><b data-count="'+settled.returned+'">'+ch(fresh?0:settled.returned)+'</b></div>';
  }else if(settled&&settled.bonus&&x){
   const d=settled.returned-settled.stake;
   banner='<div class="sl-win pg-win pg-truth'+(d>=0?' pg-truth-up':'')+'" role="status"><small>Bonus concluso</small><b>'+(d>=0?'+':'−')+ch(Math.abs(d))+'</b><em>Costo '+ch(settled.stake)+' · incasso '+ch(settled.returned)+'</em></div>';
  }
  const grid=f?gridHtml(f,now):settled&&planOf(settled)?gridHtml({grid:planOf(settled).grid},now):settled?gridHtml({grid:finalGrid(settled)},now):gridHtml(null,now);
  const lower=BETS.filter(b=>b<unit).at(-1),higher=BETS.find(b=>b>unit);
  const freeMode=f&&(f.idx!=null||(f.kind==='banner'&&f.label==='intro'));
  const dis=spinning||auto;
  const autoBtn=auto?'<button type="button" class="sl-auto sl-auto-on" data-act="pg-auto:0" aria-label="Ferma il gioco automatico"><span>'+(auto===Infinity?'∞':auto)+'</span>Stop</button>':'<button type="button" class="sl-auto" data-act="pg-automenu"'+(spinning?' disabled':'')+' aria-label="Gioco automatico"><span>⟳</span>Auto</button>';
  return '<section class="playpanel sl-room pg-room'+(x?' sl-blueprint pg-blueprint':'')+(freeMode?' pg-freemode':'')+shake+'" data-pg-room data-frame="'+(f?f.kind+(f.label||'')+':'+Math.round(f.t0):'')+'" data-state="'+(spinning?'spin':'idle')+'" aria-label="Pioggia d’Oro">'+defs+
   '<div class="pg-bg" aria-hidden="true"></div><div class="pg-rain" aria-hidden="true"></div>'+
   '<div class="pg-stage"><div class="pg-logo" aria-hidden="true"><i>OUTPLAY</i><span>Pioggia</span><b>d’Oro</b></div>'+hud+
    '<div class="pg-frame"><div class="pg-grid" role="img" aria-label="Griglia 6 per 5">'+grid+'</div>'+tag+banner+fx+'</div>'+
    '<button type="button" class="pg-buy" data-act="pg-buy"'+(dis?' disabled':'')+'><small>Compra il bonus</small><b>'+ch(unit*P.BUY)+'</b></button>'+
   '</div>'+
   '<div class="sl-bar pg-bar"><div class="sl-meter"><small>Credito</small><b>'+ch(avail)+'</b></div>'+
    '<div class="sl-bet"><button type="button" data-act="pg-bet:minus" aria-label="Riduci la puntata"'+(dis||lower==null?' disabled':'')+'>−</button><div class="sl-meter"><small>Puntata</small><b>'+ch(unit)+'</b></div><button type="button" data-act="pg-bet:plus" aria-label="Aumenta la puntata"'+(dis||higher==null?' disabled':'')+'>+</button></div>'+
    '<button type="button" class="sl-spin-btn" data-act="pg-spin"'+(dis||unit>avail?' disabled':'')+' aria-label="Gira"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a15 15 0 1 0 1 9" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="M40 10v11H29" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
    autoBtn+
    '<div class="sl-meter sl-meter-win"><small>Vincita</small><b>'+(settled?ch(settled.returned):f&&f.sum?ch(Math.round(f.sum*u)):'—')+'</b></div>'+
    '<button type="button" class="sl-info" data-act="rules:pioggia" aria-label="Tabella dei pagamenti">i</button>'+
   '</div></section>';
 }
 function finalGrid(row){try{const res=P.play(row.seed,{buy:row.buy});const sp=res.free?res.free.at(-1):res.base;return sp.steps.at(-1).grid}catch(e){return idleGrid}}
 function countUp(el,to){
  const t0=performance.now(),dur=el.closest('.pg-big')?3000:to>=2000?1500:800;
  const step=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-t0)/dur);el.textContent=ch(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
 }
 function sound(room){
  const key=room.dataset.frame;if(!key||key===lastSound||xr())return;lastSound=key;
  const kind=key.split(':')[0];
  try{
   if(kind==='drop')RoomSound.round?.('slot',600);
   else if(kind==='show'||kind==='orbs')RoomSound.chip?.();
   else if(typeof SlotFx!=='undefined'){const k={bannertrigger:'bonus',bannerintro:'intro',bannerfwin:'fwin',bannerftotal:'big'}[kind];if(k)SlotFx.sound(k)}
  }catch(e){}
 }
 function attach(){
  const room=document.querySelector('[data-pg-room]');if(!room)return;
  clearTimeout(tick);sound(room);
  if(inMotion&&current){const now=performance.now(),next=current.frames.map(f=>f.t0).filter(t=>t>now+5)[0];if(next)tick=setTimeout(()=>{if(page==='pioggia'&&inMotion)draw()},next-now+8)}
  const l=ledger(),last=l.rows.filter(r=>r.game==='pioggia'&&r.date===day()).at(-1);
  if(!inMotion&&last&&last.id===lastSettled&&!shown.has(last.id)){
   shown.add(last.id);const b=room.querySelector('.pg-win-fresh b[data-count]');if(b)countUp(b,Number(b.dataset.count));
   const tr=typeof SlotFx!=='undefined'&&!last.bonus?SlotFx.tier(last.returned,last.stake):'';if(tr&&!xr()){SlotFx.sound(tr);celebrateUntil=performance.now()+4000}
   else if(last.returned&&!xr())try{RoomSound.payout?.()}catch(e){}
  }
  if(auto&&(selected()>balance(l)||document.querySelector('#dialog')?.open))auto=0;
  if(auto&&!inMotion){clearTimeout(autoTimer);autoTimer=setTimeout(()=>{if(!auto||inMotion||page!=='pioggia'||!document.querySelector('[data-pg-room]')||document.querySelector('#dialog')?.open)return;auto--;spin(false)},Math.max(700,celebrateUntil-performance.now()))}
 }
 function spin(buy){void extraTransaction('start',{stake:String(selected()/100),buy})}
 function action(a,v){
  if(!a.startsWith('pg-'))return false;
  if(a==='pg-spin'){if(!auto&&!inMotion)spin(false);return true}
  if(a==='pg-bet'){if(inMotion||auto)return true;const cur=selected();s.pioggiaUnit=v==='plus'?(BETS.find(n=>n>cur)??cur):(BETS.filter(n=>n<cur).at(-1)??cur);save();try{RoomSound.chip()}catch(e){}draw();return true}
  if(a==='pg-buy'){const u=selected(),cost=u*P.BUY,ok=cost<=balance(ledger());
   openModal('Pioggia d’Oro','Compra il bonus','<p class="dialogtext">Entra subito nei '+P.FREE+' giri gratis con moltiplicatore crescente, senza aspettare i Soli.</p><div class="accountlines">'+line('Puntata',ch(u))+line('Costo del bonus',ch(cost)+' ('+P.BUY+' × la puntata)')+'</div>'+(xr()?'<p class="pg-buytruth">Con i Raggi X: stai per puntare <b>'+ch(cost)+' € in un solo tocco</b>, cento giri in uno. Due volte su tre il bonus rende meno di quanto costa; quasi una su cinque rende meno di un quinto.</p>':'')+'<div class="buttons">'+(ok?btn('Compra per '+ch(cost),'pg-buygo'):'<p>Il saldo non basta per questo acquisto.</p>')+btn('Annulla','close','ghost')+'</div>');return true}
  if(a==='pg-buygo'){closeModal();if(!inMotion)spin(true);return true}
  if(a==='pg-automenu'){openModal('Pioggia d’Oro','Gioco automatico','<p class="dialogtext">Quanti giri vuoi avviare con la puntata attuale? Puoi fermarli in qualsiasi momento.</p><div class="sl-batch">'+AUTO.map(n=>btn(n===Infinity?'Senza limite':n+' giri','pg-auto:'+(n===Infinity?'inf':n),'ghost')).join('')+'</div>');return true}
  if(a==='pg-auto'){if(document.querySelector('#dialog')?.open)closeModal();auto=v==='inf'?Infinity:Number(v)||0;clearTimeout(autoTimer);
   if(auto&&selected()>balance(ledger()))auto=0;
   if(auto&&!inMotion){auto--;spin(false)}else draw();return true}
  return false;
 }
 function rules(){
  const u=selected();
  openModal('Regole e pagamenti','OUTPLAY Pioggia d’Oro','<p class="dialogtext">Griglia 6×5. I simboli pagano ovunque: ne servono almeno 8 uguali. I simboli vincenti esplodono e ne cadono di nuovi (cascata) finché arrivano vincite.</p><div class="pg-paytable">'+P.PAY.map((p,k)=>'<div><span class="pg-cell pg-k'+k+'"><svg viewBox="0 0 100 100"><use href="#pg-s'+k+'"/></svg></span><small>8–9 <b>'+ch(Math.round(p[0]*u))+'</b></small><small>10–11 <b>'+ch(Math.round(p[1]*u))+'</b></small><small>12+ <b>'+ch(Math.round(p[2]*u))+'</b></small></div>').reverse().join('')+'</div><div class="accountlines">'+line('4, 5 o 6 Soli','3×, 5×, 100× la puntata e '+P.FREE+' giri gratis')+line('Sfere','Moltiplicano la vincita del giro, da ×2 a ×100. Nei giri gratis si sommano e restano')+line('3 Soli nei giri gratis','+'+P.RETRIG+' giri')+line('Compra il bonus',P.BUY+' × la puntata')+line('Vincita massima','5.000 × la puntata')+line('Ritorno medio al giocatore',pctTxt(1-P.RATE)+' (misurato su 6 milioni di giri simulati)')+'</div>'+btn('Torna al gioco','close'));
 }
 function stop(){auto=0;clearTimeout(autoTimer)}
 function leave(){stop();clearTimeout(tick)}
 const autoOn=()=>auto>0;
 const busy=()=>Math.max(0,busyUntil-performance.now());
 return {render,attach,action,begin,end,leave,stop,rules,selected,autoOn,busy,BETS};
})();
