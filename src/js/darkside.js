'use strict';
// Darkside: what X-ray mode feels like. A transition that tears the glitter
// away, a cold and unsettling room, a low drone instead of the casino music,
// and a short, blunt "truth" panel before the numbers.
const Darkside=(()=>{
 const eur=c=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 const eur0=c=>Math.round(c/100).toLocaleString('it-IT')+' €';
 const PACE={slot:500,video:500,roulette:40,blackjack:60,baccarat:60,scratch:120,lotto:30,poker:200,sport:6,orbita:60};
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 // ---------- sound ----------
 let ac=null,master=null,beat=0,live=false;
 function thump(t,g){const o=ac.createOscillator(),e=ac.createGain();o.type='sine';o.frequency.setValueAtTime(62,t);o.frequency.exponentialRampToValueAtTime(34,t+.22);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.015);e.gain.exponentialRampToValueAtTime(.0001,t+.34);o.connect(e).connect(master);o.start(t);o.stop(t+.4)}
 function startDrone(){
  if(live||typeof RoomSound==='undefined'||!RoomSound.enabled())return;
  try{
   const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=ac||new C();if(ac.state==='suspended')ac.resume();
   master=ac.createGain();master.gain.value=0;master.connect(ac.destination);master.gain.setTargetAtTime(.5,ac.currentTime,1.2);
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;lp.Q.value=6;lp.connect(master);
   const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.06;lg.gain.value=90;lfo.connect(lg).connect(lp.frequency);lfo.start();
   const voices=[[55,'sawtooth',.11],[55.6,'sawtooth',.1],[82.1,'triangle',.05],[27.5,'sine',.22],[116.9,'sine',.025]].map(([f,type,g])=>{const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.value=f;e.gain.value=g;o.connect(e).connect(lp);o.start();return o});
   master._nodes=[...voices,lfo];live=true;
   beat=setInterval(()=>{if(!live||document.hidden)return;const t=ac.currentTime+.05;thump(t,.5);thump(t+.28,.32)},1500);
   RoomSound.dark?.(true);
  }catch(e){live=false}
 }
 function stopDrone(){
  if(!live)return;live=false;clearInterval(beat);
  const m=master;try{m.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>{m._nodes?.forEach(n=>{try{n.stop()}catch(e){}});m.disconnect()},1200)}catch(e){}
  if(typeof RoomSound!=='undefined')RoomSound.dark?.(false);
 }
 function hit(){
  if(typeof RoomSound==='undefined'||!RoomSound.enabled())return;
  try{const C=window.AudioContext||window.webkitAudioContext;ac=ac||new C();if(ac.state==='suspended')ac.resume();const t=ac.currentTime;
   const o=ac.createOscillator(),e=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(30,t+1.1);e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.35,t+.06);e.gain.exponentialRampToValueAtTime(.0001,t+1.5);
   const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(90,t+1.2);o.connect(f).connect(e).connect(ac.destination);o.start(t);o.stop(t+1.6);
  }catch(e){}
 }
 // ---------- transition ----------
 function transition(to){
  if(reduce())return;
  document.querySelector('.dk-trans')?.remove();
  const el=document.createElement('div');el.className='dk-trans dk-to-'+to;el.setAttribute('aria-hidden','true');
  el.innerHTML=to==='xray'?'<div class="dk-flash"></div><div class="dk-glitter">'+Array.from({length:26},(_,i)=>'<i style="--x:'+((i*41)%100)+'%;--y:'+((i*67)%100)+'%;--d:'+(i%9)*45+'ms;--r:'+((i*53)%360)+'deg"></i>').join('')+'</div><div class="dk-black"></div><div class="dk-bars">'+Array.from({length:9},(_,i)=>'<i style="--t:'+(6+i*11)+'%;--h:'+(2+(i*7)%9)+'%;--d:'+(i*60)+'ms"></i>').join('')+'</div><div class="dk-title"><small>Raggi X</small><b data-t="Dietro lo sberluccichio">Dietro lo sberluccichio</b></div>':'<div class="dk-shine"></div>';
  document.body.appendChild(el);if(to==='xray')hit();
  setTimeout(()=>el.remove(),to==='xray'?2100:700);
 }
 function sync(){
  const on=typeof Theatre!=='undefined'&&Theatre.active()&&Theatre.xray();
  document.body.classList.toggle('dk-on',on);
  if(on)startDrone();else stopDrone();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrone();else sync()});
 // ---------- the blunt truth ----------
 function truth(k,rows,stats,rate){
  const n=rows.length,min=stats.elapsedMs/60000;
  const measured=n>=3&&min>=1,perHour=measured?Math.round(n/min*60):PACE[k]||60;
  const avg=n?stats.stake/n:(Tables.parseMoney(amountText[k])||stakes[k]||100);
  const hour=avg*rate*perHour,year=hour*365,keep=rate*100;
  const like=year>=1200000?'Il prezzo di un’auto.':year>=300000?'Una vacanza per tutta la famiglia, ogni anno.':year>=100000?'Più di un mese di affitto.':year>=30000?'Le bollette di tutto l’inverno.':'Una cena fuori ogni mese, buttata.';
  const unit=k==='slot'||k==='video'?'giri':k==='blackjack'||k==='baccarat'||k==='poker'?'mani':'giocate';
  return '<section class="dk-truth"><small>La verità su questo tavolo</small><h3>Più giochi, più è certo che perdi.</h3>'+
   '<div class="dk-split" role="img" aria-label="Su 100 euro puntati il banco ne trattiene in media '+keep.toLocaleString('it-IT',{maximumFractionDigits:2})+'"><div class="dk-split-bar"><i style="width:'+Math.max(3,Math.min(60,keep*4))+'%"></i></div><p>Su ogni <b>100 €</b> che punti, il banco se ne tiene in media <b class="dk-red">'+eur(Math.round(keep*100))+'</b>. Non a volte: a ogni giro, per sempre.</p></div>'+
   '<ul class="dk-facts"><li><b class="dk-red">−'+eur(Math.round(hour))+'</b><span>ogni ora, '+(measured?'al tuo ritmo di ':'a un ritmo normale di ')+perHour+' '+unit+' l’ora</span></li>'+
   '<li><b class="dk-red">−'+eur0(year)+'</b><span>in un anno, giocando un’ora al giorno. '+like+'</span></li></ul>'+
   '<p class="dk-say">Il gioco non è truccato. È peggio: è <em>progettato</em>. Luci, suoni e «quasi vincite» servono a una cosa sola: tenerti seduto finché il conto torna a loro.</p></section>';
 }
 return {transition,sync,truth};
})();
