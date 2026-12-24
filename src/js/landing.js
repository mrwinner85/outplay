'use strict';
// Landing: also rendered at build time into index.html, so it uses no state.
const Landing=(()=>{
 const seg=()=>{const P=(r,a)=>{const t=(a-90)*Math.PI/180;return (200+r*Math.cos(t)).toFixed(2)+' '+(200+r*Math.sin(t)).toFixed(2)};return '<svg viewBox="0 0 400 400" class="ring" id="hour-ring" aria-hidden="true">'+Array.from({length:24},(_,i)=>{const a=i*15+1.5,b=(i+1)*15-1.5;return '<path style="--i:'+i+';--v:1" class="lit" d="M'+P(192,a)+'A192 192 0 0 1 '+P(192,b)+'L'+P(152,b)+'A152 152 0 0 0 '+P(152,a)+'Z"/>'}).join('')+'</svg>'};
 function html(){
  return '<div class="land"><section class="hero-l"><div class="hl-t"><h1>Qui il gioco lo smonti tu.</h1><p>Slot, roulette e blackjack come quelli dei casinò online. Soldi finti, trucchi a vista. Per capire perché è così difficile smettere, e riuscirci.</p><div class="buttons"><button type="button" class="primary" data-act="journeyopen">Comincia, due minuti</button><button type="button" class="ghost" data-act="impulse">Ho voglia di giocare adesso</button></div><p class="fine">Gratis, senza registrazione. Quello che scrivi resta sul tuo dispositivo.</p></div>'+
  '<div class="hour" id="hour"><div class="hour-r">'+seg()+'<div class="dial-c"><b id="hour-n">100 €</b><span id="hour-s">in tasca</span></div></div><div class="hour-c"><h2>Un’ora di slot, un euro a giro. Quanto ti resta?</h2><label class="demo-r"><span>Secondo me <b id="hour-o">80 €</b></span><input type="range" id="hour-g" min="0" max="200" step="5" value="80"></label><button type="button" class="primary" data-act="hour">Fai passare l’ora</button><p class="fine" id="hour-f">Un giro ogni 6 secondi, sulla slot del Laboratorio. È una simulazione: l’esito cambia ogni volta.</p></div></div></section>'+
  '<section class="how"><figure><img src="media/app-sala.webp" alt="Una slot del Laboratorio, identica a quelle dei casinò online" width="780" height="1688" loading="lazy" decoding="async"><figcaption><b>Giochi come sempre.</b> Undici giochi, con luci, suoni e ritmo di quelli veri. I soldi no.</figcaption></figure><figure><img src="media/app-raggi.webp" alt="La stessa slot con i Raggi X accesi: ogni trucco è numerato" width="780" height="1688" loading="lazy" decoding="async"><figcaption><b>Accendi i Raggi X.</b> Il gioco si spoglia e ti fa vedere dove vanno i soldi, mentre ci vanno.</figcaption></figure><figure><img src="media/app-voglia.webp" alt="Il timer di dieci minuti con la curva della voglia" width="780" height="1688" loading="lazy" decoding="async"><figcaption><b>Quando arriva la voglia,</b> un tasto. Dieci minuti in cui non devi decidere niente, e la guardi scendere.</figcaption></figure></section>'+
  '<section class="doors-l"><button type="button" data-act="journeyrole:player"><b>Gioco io</b><span>Capire, mettere ostacoli, contare i giorni.</span></button><button type="button" data-act="journeyrole:family"><b>Gioca qualcuno a cui tengo</b><span>Trovare le parole, proteggere la casa, non restare da soli.</span></button></section>'+
  '<section class="trust"><p>OUTPLAY non ospita pubblicità, non guadagna dalle tue giocate e non ha accordi con nessun casinò. Non sostituisce una cura: se serve qualcuno che lo fa di mestiere, il <a href="tel:800558822">Telefono Verde 800 558822</a> è gratuito e anonimo.</p><div class="buttons"><button type="button" class="textbtn" data-act="introvideo">Guarda il video, un minuto e mezzo</button><button type="button" class="textbtn" data-act="nav:laboratorio">Entra subito nel Laboratorio</button></div></section></div>';
 }
 // One hour on the lab's own five-reel slot: 600 spins at 1 euro.
 function hour(){let wallet=10000,pot=typeof seedPot==='number'?seedPot:0;const pts=[wallet];let n=0;for(;n<600&&wallet>=100;n++){wallet-=100;let t=auroraSpin(100,pot,false);pot=t.nextPot;wallet+=t.returned;while(t.freeNext){t=auroraSpin(100,pot,true);pot=t.nextPot;wallet+=t.returned}pts.push(wallet)}return {wallet,n,pts}}
 let running=0;
 async function play(){
  if(running)return;running=1;const b=document.querySelector('[data-act="hour"]'),guess=+$('#hour-g').value,r=hour(),segs=[...document.querySelectorAll('#hour-ring path')],T=calm()?0:3600,t0=performance.now();
  b.disabled=true;$('#hour').classList.add('on');
  const put=(w,f)=>{$('#hour-n').textContent=Math.round(w/100)+' €';const k=Math.min(24,w/10000*24);segs.forEach((e,i)=>e.style.setProperty('--v',Math.max(0,Math.min(1,k-i)).toFixed(2)));$('#hour-s').textContent=f<1?Math.round(f*60)+' min':r.n<600?'finiti dopo '+Math.round(r.n/10)+' min':'dopo un’ora'};
  await new Promise(ok=>{const step=()=>{const f=T?Math.min(1,(performance.now()-t0)/T):1,i=Math.min(r.pts.length-1,Math.floor(f*600));if(!$('#hour-n')){ok();return}put(r.pts[i],i>=r.pts.length-1&&f<1&&r.n<600?1:f);if(f<1&&i<r.pts.length-1)requestAnimationFrame(step);else ok()};step()});
  if(!$('#hour-n')){running=0;return}
  put(r.wallet,1);let below=0,dry=0;for(let i=0;i<100;i++){const x=hour();below+=x.wallet<10000;dry+=x.n<600;if(i%20===19)await new Promise(ok=>setTimeout(ok))}
  running=0;if(!$('#hour'))return;b.disabled=false;b.textContent='Rifallo';$('#hour').classList.remove('on');const d=Math.round(r.wallet/100);
  $('#hour .hour-c h2').innerHTML=(d>100?'Ti restano '+d+' €. Capita, ed è così che si torna.':'Ti restano '+d+' €. Avevi detto '+guess+'.');
  $('#hour-f').innerHTML='Abbiamo fatto fare la stessa ora ad altre 100 persone: <b>'+below+'</b> escono con meno di quello che avevano, <b>'+dry+'</b> restano a zero prima della fine.';
 }
 return {html,play,hour};
})();
if(typeof module!=='undefined')module.exports=Landing;
