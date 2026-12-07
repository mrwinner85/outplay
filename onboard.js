'use strict';
// Onboard: the intro video ("Come funziona OUTPLAY") on the home page and
// on first open, before the personal journey starts.
const Onboard=(()=>{
 const SRC='media/outplay-intro.mp4?v=3',POSTER='media/outplay-intro.webp';
 function card(){
  return '<section class="ob-video-card"><button class="ob-thumb" data-act="introvideo" aria-label="Guarda il video Come funziona OUTPLAY"><img src="'+POSTER+'" alt="" loading="lazy"><span class="ob-play" aria-hidden="true"></span><span class="ob-len">1:36</span></button><div class="ob-copy"><small>IN UN MINUTO E MEZZO</small><h3>Come funziona OUTPLAY</h3><p>Il Laboratorio con i giochi veri, i Raggi X che smontano i trucchi mentre giochi, la prova di un’ora con 100 € e l’aiuto quando serve.</p>'+btn(s.introVideoSeen?'Riguarda il video':'Guarda il video','introvideo','ghost')+'</div></section>';
 }
 function open(first){
  s.introVideoSeen=true;save();
  openModal('OUTPLAY &nbsp;/&nbsp; VIDEO','Come funziona OUTPLAY','<div class="ob-player"><video src="'+SRC+'" poster="'+POSTER+'" controls autoplay playsinline preload="auto"></video></div>'+
   (first?'<p class="dialogtext">Quando vuoi, partiamo: poche domande per costruire il tuo percorso.</p><div class="buttons">'+btn('Inizia il percorso','introstart')+btn('Salta il video','introstart','ghost')+'</div>':''));
  $('#dialog').classList.add('ob-wide');
 }
 function action(a){
  if(a==='introvideo'){open(false);return true}
  if(a==='introstart'){closeModal();if(typeof ProfileJourney!=='undefined')ProfileJourney.begin();return true}
  return false;
 }
 // stop the video whenever the dialog closes or its content changes
 const dlg=document.getElementById('dialog');
 if(dlg){dlg.addEventListener('close',()=>{dlg.querySelectorAll('video').forEach(v=>v.pause());dlg.classList.remove('ob-wide')});
  new MutationObserver(()=>{if(!dlg.querySelector('.ob-player'))dlg.classList.remove('ob-wide')}).observe(document.getElementById('modal'),{childList:true})}
 return {card,open,action};
})();
