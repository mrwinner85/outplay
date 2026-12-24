'use strict';
// Lab: the lobby, the pause before entering and the twenty-minute stop.
const Lab=(()=>{
 const G=[
  ['roulette','rv:classic','wheel','media/roulette-room','Croupier dal vivo, zero singolo'],
  ['roulette','rv:auto','wheel','media/roulette-auto','Senza croupier, un giro ogni 30 secondi','OUTPLAY Roulette Auto'],
  ['roulette','rv:light','wheel','media/roulette-light','Numeri fortunati fino a 500 volte','OUTPLAY Roulette Fulmini'],
  ['blackjack','table:blackjack','cards','media/bj-studio','Carta, stai o raddoppia'],
  ['baccarat','table:baccarat','cards','media/studio-prive','Punto, Banco, Pareggio'],
  ['video','table:video','reels','media/aurora-temple','Linee, giri gratis e jackpot'],
  ['pioggia','table:pioggia','reels','media/pioggia-bg','Cascate, moltiplicatori, compra bonus'],
  ['slot','table:slot','reels','media/luna-oro','Tre rulli, come al bar'],
  ['scratch','table:scratch','fast','media/tile-scratch','Un biglietto da grattare'],
  ['lotto','table:lotto','fast','media/tile-lotto','Venti numeri, subito'],
  ['poker','table:poker','cards','media/tile-poker','Cinque carte, un cambio'],
  ['sport','table:sport','fast','media/tile-sport','Quote che cambiano e cash-out'],
  ['orbita','table:orbita','fast','media/tile-orbita','La ruota col premio nascosto']];
 const CATS=[['all','Tutti'],['reels','Slot'],['wheel','Roulette'],['cards','Carte'],['fast','Rapidi e sport']];
 const fav=()=>{const g=s.journey?.answers?.games||s.journeyCard?.answers?.games||[];return x=>g.includes(x[0])?0:1};
 const tile=(x,wide)=>'<button type="button" class="game g-'+x[0]+(wide?' wide':'')+(x[3]?'':' plain-g')+'" data-act="'+x[1]+'">'+(x[3]?'<img src="'+x[3]+'.webp" alt="" loading="lazy" decoding="async">':'')+'<span><b>'+(x[5]||gameNames[x[0]]).replace('OUTPLAY ','<i>OUTPLAY</i> ')+'</b><em>'+x[4]+'</em></span></button>';
 function page(){
  const f=fav(),t=Physics.totals(todayRows()),list=G.filter(x=>lobbyFilter==='all'||x[2]===lobbyFilter).map((x,i)=>[x,i]).sort((a,b)=>f(a[0])-f(b[0])||a[1]-b[1]).map(x=>x[0]);
  const suspended=s.labSession?.suspended&&s.labSession.game?s.labSession.game:'';
  return '<div class="o lab-p">'+intro('Il Laboratorio','Giochi identici a quelli dei casinò online, con soldi finti. Entra per vedere come funzionano, non per passare il tempo.')+
   (Insights.high(s)?'<p class="note-l">Per te i Raggi X partono già accesi. Puoi spegnerli dal tavolo.</p>':'')+
   (suspended?'<div class="note-l">Hai un tavolo in sospeso: '+gameNames[suspended]+'. '+btn('Riprendi','table:'+suspended,'textbtn')+btn('Chiudi e fai il punto','endsuspended','textbtn')+'</div>':'')+
   '<div class="chips" role="group" aria-label="Filtra i giochi">'+CATS.map(([k,l])=>chip('filter:'+k,l,lobbyFilter===k)).join('')+'</div><div class="games">'+list.map((x,i)=>tile(x,(list.length-2)%3===2&&i>=list.length-2)).join('')+'</div>'+
   (t.count?sec('Oggi al tavolo','<section class="facts">'+fact(t.count,t.count===1?'giocata':'giocate')+fact(money(t.stake),'puntati')+fact(money(t.returned),'tornati')+fact(signed(t.net),'a fine conto')+'</section>'+btn('Tutte le giocate','history','textbtn'),'Se fossero stati soldi veri.'):'')+
   sec('Prima volta?','<p class="say">Un giro alla roulette, al rallentatore. Punti un euro finto e vedi dove va a finire.</p>'+row(btn('Fai il giro guidato','tour-start','ghost'),btn('Trucchi scoperti','lc-collection','textbtn')))+'</div>';
 }
 // Shown when the person asks to play while an urge is running or just ended.
 let passed=0;
 const mustWait=()=>Date.now()-passed>3600000&&(Insights.labWait(s)||(quietNow()?'quiet':''));
 function gate(k){
  const w=mustWait();
  return '<div class="o o-gate"><h1>'+({live:'Il timer è ancora acceso.',recent:'La voglia è appena passata.',quiet:'Queste sono le ore che proteggi.'})[w]+'</h1><p>'+({live:'Il Laboratorio fa vedere luci e suoni veri: con la voglia addosso può farla salire.',recent:'Luci e suoni possono riaccenderla. Il Laboratorio resta qui: fra un’ora è un momento migliore.',quiet:'Hai scelto di tenerle libere dal gioco, dalle '+s.start+' alle '+s.end+'. Anche da quello finto.'})[w]+'</p>'+row(w==='live'?btn('Torna al timer','impulse'):btn('Leggi un capitolo','lesson:'+Learn.nextOne()),btn('Entro con i Raggi X accesi','labenter:'+k,'textbtn'))+'</div>';
 }
 function enter(k){passed=Date.now();s.labForceX=true;go(isGame(k)?k:'laboratorio')}
 // Tables start with X-ray on for people who told us it is heavy, or who skipped the pause.
 function opened(){const ls=s.labSession;if(!ls||ls.opened)return;ls.opened=1;if((Insights.high(s)||s.labForceX)&&!ls.studioPhase)ls.studioPhase='xray';delete s.labForceX;save()}
 function tick(min){
  const ls=s.labSession;if(!ls||min<20||inMotion||$('#dialog').open||$('#urge').open)return;const n=Math.floor(min/20);if((ls.stops||0)>=n)return;
  ls.stops=n;save();const t=sessionStats();
  openModal('Tempo','Sei qui da '+min+' minuti.','<p class="say">'+(t.count?'Hai puntato '+money(t.stake)+' e '+(t.net<0?'ne mancano '+money(-t.net):t.net>0?'sei sopra di '+money(t.net)+', per ora':'sei in pari')+'.':'')+' Per capire un trucco bastano pochi giri.</p>'+row(btn('Chiudo qui','exitgame'),btn('Ancora un po’','close','ghost')));
 }
 return {page,gate,mustWait,enter,opened,tick};
})();
