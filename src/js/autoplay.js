'use strict';
// AutoPlay: repeat the same bet for N rounds (or without limit) at the tables
// that have no native autoplay: roulette (repeats the last slip) and baccarat.
const AutoPlay=(()=>{
 let n=0,game='',timer=0;
 const OPTS=[10,25,50,100,Infinity];
 const on=k=>n>0&&(!k||game===k);
 const label=()=>n===Infinity?'∞':String(n);
 const busy=()=>inMotion||!!document.querySelector('#dialog')?.open;
 function stop(){n=0;game='';clearTimeout(timer)}
 function spent(k){if(on(k)&&n!==Infinity)n--;if(n<=0)stop()}
 function button(k,off){
  return on(k)?'<button type="button" class="ap-btn ap-on" data-act="ap-stop" aria-label="Ferma il gioco automatico"><b>'+label()+'</b><span>Stop</span></button>':'<button type="button" class="ap-btn" data-act="ap-menu"'+(off?' disabled':'')+' aria-label="Gioco automatico"><b>⟳</b><span>Auto</span></button>';
 }
 function menu(){
  const k=page,hint=k==='roulette'?'Ripete a ogni giro le fiche che hai sul tappeto (o l’ultima puntata).':'Ripete la stessa puntata a ogni mano.';
  openModal(gameNames[k]||'Tavolo','Gioco automatico','<p class="dialogtext">'+hint+' Puoi fermarlo in qualsiasi momento.</p><div class="sl-batch">'+OPTS.map(x=>btn(x===Infinity?'Senza limite':x+(k==='roulette'?' giri':' mani'),'ap-start:'+(x===Infinity?'inf':x),'ghost')).join('')+'</div>');
 }
 function tick(k){
  if(!on(k)||k==='roulette'||busy())return;
  clearTimeout(timer);
  timer=setTimeout(()=>{
   if(!on(k)||page!==k||busy())return;
   const unit=Tables.parseMoney(amountText[k]??String(stakes[k]/100))||0;
   if(!unit||unit>balance(ledger())){stop();notify('Gioco automatico fermato: credito insufficiente.');draw();return}
   spent(k);void transact('new');
  },1300);
 }
 function action(a,v){
  if(!a.startsWith('ap-'))return false;
  if(a==='ap-menu'){if(!inMotion)menu();return true}
  if(a==='ap-stop'){stop();draw();return true}
  if(a==='ap-start'){
   closeModal();n=v==='inf'?Infinity:Math.max(0,Number(v)||0);game=page;
   if(page==='roulette'&&!ticket.length&&!lastRouletteSlip().length){stop();notify('Metti prima le fiche sul tappeto: il gioco automatico ripeterà quella puntata.')}
   draw();tick(page);return true;
  }
  return true;
 }
 return {on,stop,spent,button,tick,action,label};
})();
