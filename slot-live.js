'use strict';
// Luna d'Oro, presented like a premium online video slot: themed backdrop,
// DOM reels that spin with blur and stop one by one with a bounce, an
// anticipation spin on the last reel when the first two match, a counted-up
// win banner (also when the "win" is smaller than the bet), autoplay.
const SlotLive=(()=>{
 const N=6,BETS=[20,50,100,200,500,1000,2000,5000];
 const fmt=new Intl.NumberFormat('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const ch=c=>fmt.format(c/100);
 const mod=(a,n)=>(a%n+n)%n;
 const spins=new Map(),shown=new Set();let busyUntil=0,auto=0,autoTimer=0,lastSettled='';
 const xr=()=>s.labSession?.studioPhase==='xray';

 const defs='<svg class="sl-defs" aria-hidden="true" width="0" height="0"><defs>'+
  '<radialGradient id="sl-red" cx="35%" cy="30%"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".45" stop-color="#e0152c"/><stop offset="1" stop-color="#7d0614"/></radialGradient>'+
  '<radialGradient id="sl-yel" cx="35%" cy="30%"><stop offset="0" stop-color="#fff7b0"/><stop offset=".5" stop-color="#ffd21f"/><stop offset="1" stop-color="#c98a00"/></radialGradient>'+
  '<radialGradient id="sl-grn" cx="35%" cy="30%"><stop offset="0" stop-color="#b6ff9a"/><stop offset=".5" stop-color="#2fbf3c"/><stop offset="1" stop-color="#0d6a1c"/></radialGradient>'+
  '<linearGradient id="sl-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f1c04a"/><stop offset="1" stop-color="#9a6410"/></linearGradient>'+
  '<linearGradient id="sl-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".5" stop-color="#53c8ff"/><stop offset="1" stop-color="#1747c9"/></linearGradient>'+
  '<linearGradient id="sl-seven" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".5" stop-color="#d0021b"/><stop offset="1" stop-color="#6e0010"/></linearGradient>'+
  '<symbol id="sl-s0" viewBox="0 0 100 100"><path d="M50 14c-6 18-18 30-24 44M50 14c4 16 14 28 22 40" fill="none" stroke="#2c7a1f" stroke-width="5" stroke-linecap="round"/><path d="M50 14c10-8 26-8 32 2-12 6-24 4-32-2z" fill="url(#sl-grn)"/><circle cx="28" cy="68" r="19" fill="url(#sl-red)" stroke="#5a0410" stroke-width="2"/><circle cx="72" cy="64" r="19" fill="url(#sl-red)" stroke="#5a0410" stroke-width="2"/><ellipse cx="22" cy="61" rx="5" ry="3" fill="#fff" opacity=".7"/><ellipse cx="66" cy="57" rx="5" ry="3" fill="#fff" opacity=".7"/></symbol>'+
  '<symbol id="sl-s1" viewBox="0 0 100 100"><path d="M10 52C14 28 36 18 54 20c20 2 34 14 38 30-4 22-26 34-46 32C26 80 12 70 10 52z" fill="url(#sl-yel)" stroke="#8a5d00" stroke-width="2.5"/><path d="M8 52l-6-3M92 50l6-3" stroke="#8a5d00" stroke-width="5" stroke-linecap="round"/><ellipse cx="36" cy="38" rx="12" ry="5" fill="#fff" opacity=".55" transform="rotate(-18 36 38)"/></symbol>'+
  '<symbol id="sl-s2" viewBox="0 0 100 100"><g fill="url(#sl-grn)" stroke="#0b5216" stroke-width="2"><path d="M50 48C34 46 22 34 30 22s20-2 20 10c0-12 12-22 20-10s-4 24-20 26z"/><path d="M50 52c-16 2-28 14-20 26s20 2 20-10c0 12 12 22 20 10s-4-24-20-26z"/><path d="M48 50C46 34 34 22 22 30s-2 20 10 20c-12 0-22 12-10 20s24-4 26-20z"/><path d="M52 50c2-16 14-28 26-20s2 20-10 20c12 0 22 12 10 20s-24-4-26-20z"/></g><path d="M52 54c6 14 10 26 22 34" fill="none" stroke="#0b5216" stroke-width="5" stroke-linecap="round"/></symbol>'+
  '<symbol id="sl-s3" viewBox="0 0 100 100"><circle cx="50" cy="12" r="6" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2"/><path d="M50 16c-20 0-28 18-28 36 0 12-6 18-12 24h80c-6-6-12-12-12-24 0-18-8-36-28-36z" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2.5"/><circle cx="50" cy="84" r="8" fill="url(#sl-gold)" stroke="#7a4d06" stroke-width="2"/><path d="M36 30c-6 8-7 18-7 26" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/></symbol>'+
  '<symbol id="sl-s4" viewBox="0 0 100 100"><path d="M24 18h52l20 24-46 50L4 42z" fill="url(#sl-blue)" stroke="#0d2f8a" stroke-width="2.5"/><path d="M4 42h92M24 18l14 24 12-24 12 24 14-24M38 42l12 50 12-50" fill="none" stroke="#e8fbff" stroke-width="1.6" opacity=".8"/><path d="M28 24l-10 14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></symbol>'+
  '<symbol id="sl-s5" viewBox="0 0 100 100"><text x="50" y="86" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="96" fill="url(#sl-seven)" stroke="url(#sl-gold)" stroke-width="5" paint-order="stroke">7</text></symbol>'+
  '</defs></svg>';
 const sym=i=>'<span class="sl-sym sl-sym-'+i+'"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sl-s'+i+'"/></svg></span>';

 function timing(o){
  const stops=[1050,1500,1950];
  const tease=o[0]===o[1];
  if(tease)stops[2]=3500;
  return {stops,tease,end:stops[2]+320};
 }
 function reels(row,prior,spinning){
  const o=row?.outcome??[0,5,4],prev=prior??[0,5,4];
  let plan=null,now=performance.now();
  if(spinning){
   if(!spins.has(row.id))spins.set(row.id,{start:now,...timing(o)});
   plan=spins.get(row.id);busyUntil=Math.max(busyUntil,plan.start+plan.end);
  }
  return o.map((end,i)=>{
   let items,style='';
   if(plan&&now<plan.start+plan.stops[i]+300){
    const turns=3+i*2+(plan.tease&&i===2?5:0),m=3+turns*N+mod(prev[i]-end,N);
    items=Array.from({length:m},(_,j)=>sym(mod(end-1+j,N))).join('');
    const delay=Math.round(plan.start-now);
    style=' style="--m:'+m+';--from:'+(-(m-3)/m*100)+'%;--dur:'+plan.stops[i]+'ms;animation-delay:'+delay+'ms"';
    const tease=plan.tease&&i===2?' sl-tease':'';
    return '<div class="sl-reel'+tease+'" style="--blur-dur:'+plan.stops[i]+'ms;--blur-delay:'+delay+'ms"><div class="sl-strip sl-spin"'+style+'>'+items+'</div></div>';
   }
   items=[mod(end-1,N),end,mod(end+1,N)].map(sym).join('');
   return '<div class="sl-reel"><div class="sl-strip" style="--m:3">'+items+'</div></div>';
  }).join('');
 }

 function render(l){
  const rows=l.rows.filter(r=>r.game==='slot'&&r.date===day());
  const last=rows.at(-1),prior=rows.at(-2);
  const spinning=inMotion&&!!last&&page==='slot';
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0,avail=balance(l),x=xr();
  const settled=!spinning&&last;
  const fresh=settled&&!shown.has(last.id)&&last.id===lastSettled;
  const win=settled&&last.returned>0;
  const big=win&&last.returned>=last.stake*15;
  const line=win&&last.outcome[0]===last.outcome[1];
  let banner='';
  if(win){
   const disguised=last.returned<last.stake;
   banner='<div class="sl-win'+(fresh?' sl-win-fresh':'')+(big?' sl-big':'')+'" role="status"><small>'+(big?'Grande vincita':'Vincita')+'</small><b data-count="'+last.returned+'">'+ch(fresh?0:last.returned)+'</b>'+(x&&disguised?'<em>Hai puntato '+ch(last.stake)+': il saldo scende di '+ch(last.stake-last.returned)+'</em>':'')+'</div>';
  }
  const coins=fresh&&big?'<div class="sl-coins" aria-hidden="true">'+Array.from({length:28},(_,i)=>'<i style="--x:'+((i*37)%100)+'%;--d:'+(i%7)*90+'ms;--s:'+(0.7+(i%5)*0.12)+'"></i>').join('')+'</div>':'';
  const bi=Math.max(0,BETS.indexOf(unit));
  const autoBtn=auto?'<button type="button" class="sl-auto sl-auto-on" data-act="sl-auto:0" aria-label="Ferma il gioco automatico"><span>'+auto+'</span>Stop</button>':'<button type="button" class="sl-auto" data-act="sl-auto:10"'+(spinning?' disabled':'')+' aria-label="Gioco automatico, 10 giri"><span>⟳</span>Auto</button>';
  return '<section class="playpanel sl-room'+(x?' sl-blueprint':'')+'" data-sl-room data-state="'+(spinning?'spin':'idle')+'" aria-label="Luna d’Oro">'+defs+
   '<div class="sl-bg" aria-hidden="true"></div>'+
   '<div class="sl-cabinet"><div class="sl-logo" aria-hidden="true"><span>Luna</span><b>d’Oro</b></div>'+
    '<div class="sl-window'+(line&&!spinning?' sl-line-win'+(last.outcome[1]===last.outcome[2]?' sl-triple':''):'')+'"><div class="sl-reels" role="img" aria-label="'+esc(last?last.outcome.map(n=>Physics.symbols[n]).join(', '):'Rulli in attesa')+'">'+reels(last,prior?.outcome,spinning)+'</div><span class="sl-payline" aria-hidden="true"></span></div>'+
    banner+coins+
   '</div>'+
   '<div class="sl-bar"><div class="sl-meter"><small>Credito</small><b>'+ch(avail)+'</b></div>'+
    '<div class="sl-bet"><button type="button" data-act="denom:'+BETS[Math.max(0,bi-1)]/100+'" aria-label="Riduci la puntata"'+(spinning||auto||bi===0?' disabled':'')+'>−</button><div class="sl-meter"><small>Puntata</small><b>'+ch(unit)+'</b></div><button type="button" data-act="denom:'+BETS[Math.min(BETS.length-1,bi+1)]/100+'" aria-label="Aumenta la puntata"'+(spinning||auto||bi===BETS.length-1?' disabled':'')+'>+</button></div>'+
    '<button type="button" class="sl-spin-btn" data-act="wager"'+(spinning||auto||!unit||unit>avail?' disabled':'')+' aria-label="Gira"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 20a15 15 0 1 0 1 9" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/><path d="M40 10v11H29" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
    autoBtn+
    '<div class="sl-meter sl-meter-win"><small>Vincita</small><b>'+(settled?ch(last.returned):'—')+'</b></div>'+
    '<button type="button" class="sl-info" data-act="rules:slot" aria-label="Tabella dei pagamenti">i</button>'+
   '</div></section>';
 }
 function countUp(el,to){
  const t0=performance.now(),dur=to>=2000?1600:900;
  const step=now=>{if(!el.isConnected)return;const k=Math.min(1,(now-t0)/dur);el.textContent=ch(Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
 }
 function attach(){
  const room=document.querySelector('[data-sl-room]');if(!room)return;
  const l=ledger(),last=l.rows.filter(r=>r.game==='slot'&&r.date===day()).at(-1);
  if(!inMotion&&last&&!shown.has(last.id)&&last.id===lastSettled){
   shown.add(last.id);const b=room.querySelector('.sl-win-fresh b[data-count]');if(b)countUp(b,Number(b.dataset.count));
  }
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0;
  if(auto&&(unit>balance(l)||document.querySelector('#dialog')?.open))auto=0;
  if(auto&&!inMotion){clearTimeout(autoTimer);autoTimer=setTimeout(()=>{if(!auto||inMotion||page!=='slot'||!document.querySelector('[data-sl-room]'))return;auto--;void transact('new').then(()=>{if(!auto)draw()})},900)}
 }
 function settledRow(row){lastSettled=row.id}
 function action(a,v){
  if(a!=='sl-auto')return false;
  auto=Number(v)||0;clearTimeout(autoTimer);
  const unit=Tables.parseMoney(amountText.slot??String(stakes.slot/100))||0;
  if(auto&&(unit>balance(l)||document.querySelector('#dialog')?.open))auto=0;
  if(auto&&!inMotion){auto--;void transact('new')}else draw();
  return true;
 }
 function leave(){auto=0;clearTimeout(autoTimer)}
 const busy=()=>Math.max(0,busyUntil-performance.now());
 return {render,attach,action,leave,busy,settledRow};
})();
