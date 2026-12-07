'use strict';

const LoungeGames=(()=>{
 const units=new Intl.NumberFormat('it-IT',{minimumFractionDigits:0,maximumFractionDigits:2});
 const chips=cents=>units.format(cents/100)+' ƒ';
 const extraLabels={scratch:'Prendi il biglietto',lotto:'Estrai',poker:'Distribuisci',sport:'Conferma la giocata',orbita:'Gira la ruota'};
 function choice(action,label,active,disabled=false){
  return '<button type="button" data-act="'+action+'" aria-pressed="'+active+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 }
 function ordinaryStake(k){
  const value=amountText[k]??String(stakes[k]/100).replace('.',',');
  return '<label class="lounge-stake">Puntata <span><input id="free-amount" aria-label="Puntata in fiche" inputmode="decimal" autocomplete="off" maxlength="14" value="'+esc(value)+'"> ƒ</span></label><div class="chiprack">'+[1,2,5,10].map((n,i)=>'<button type="button" class="casino-chip c'+i+'" data-act="denom:'+n+'" aria-label="Punta '+n+' fiche">'+n+'</button>').join('')+'</div>';
 }
 function guests(h,last){
  const selected=h?.behind||behindSeat(),disabled=!!h||inMotion;
  const seats=Object.entries(Tables.seatNames).map(([id,name])=>{
   const result=last?.peers?.find(p=>p.id===id),cards=!h&&(last?.behind===id?last.outcome.player:result?.cards);
   return choice('bjseat:'+id,'<span class="lounge-avatar" aria-hidden="true">'+name.charAt(0)+'</span>'+esc(name)+(cards?'<small>'+Tables.points(cards)+'</small>':''),selected===id,disabled);
  }).join('');
  return '<div class="lounge-seats" role="group" aria-label="Posto al blackjack">'+choice('bjseat:main','La mia mano',!selected,disabled)+seats+'</div>';
 }
 function baseControls(k,l,h){
  if(h){
   const tag='bj:'+h.id+','+h.version+',';
   return '<div class="lounge-actions">'+btn('Carta',tag+'hit')+btn('Stai',tag+'stand','ghost')+(h.player.length===2&&balance(l,h.date)>=h.stake?btn('Raddoppia',tag+'double','ghost'):'')+'</div>';
  }
  const sides=k==='baccarat'?'<div class="lounge-sides" role="group" aria-label="Lato della puntata">'+Object.entries(sideNames).map(([id,name])=>choice('side:'+id,name,side===id,inMotion)).join('')+'</div>':'';
  const following=k==='blackjack'&&behindSeat();
  const call=k==='slot'?'Gira i rulli':following?'Punta dietro '+Tables.seatNames[following]:'Distribuisci';
  return sides+'<div class="lounge-bar">'+ordinaryStake(k)+'<button class="primary" type="button" data-act="wager" '+(inMotion||AutoPlay.on(k)?'disabled':'')+'>'+call+'</button>'+(k==='baccarat'?AutoPlay.button(k,inMotion):'')+'</div>';
 }
 function extraControls(k,h,last){
  if(h){
   if(k==='orbita')return orbitBonusControls(h);
   const done=btn(({scratch:'Gratta e scopri',sport:'Attendi il risultato',poker:'Cambia e valuta'})[k],'resolveextra');
   return '<div class="lounge-actions">'+done+(k==='sport'?btn('Cash-out '+chips(currentQuote(h).offer),'cashextra','ghost'):'')+'</div>';
  }
  const unit=last?.unit||100;
  const input='<label class="lounge-stake">Puntata <span><input type="number" inputmode="decimal" name="stake" min=".01" step=".01" required value="'+unit/100+'"> ƒ</span></label>';
  const options=k==='lotto'?'<label class="lounge-stake">Numero <span><input type="number" name="pick" min="1" max="90" step="1" required value="'+(last?.pick||1)+'"></span></label>':k==='sport'?'<label class="lounge-stake">Squadra<select name="team"><option>Porto Blu</option><option'+(last?.team==='Valle Oro'?' selected':'')+'>Valle Oro</option></select></label>':'';
  return '<form class="lounge-bar" data-flow="extra">'+input+options+'<button type="submit" class="primary" '+(inMotion?'disabled':'')+'>'+extraLabels[k]+'</button></form>';
 }
 function scene(k,l,h,last){
  if(isCardGame(k))return feltCards(k,h,last);
  if(k==='slot')return TableRoom.stage(k,last);
  let art=cabinetScene(k,h,last,l);
  if(last&&(k==='scratch'||k==='poker'))art=art.replace(money(last.returned),chips(last.returned));
  if(k==='sport')art=art.replace('PARTITA SIMULATA','MATCH LIVE');
  return art;
 }
 function render(k,l){
  const last=l.rows.filter(r=>r.game===k&&r.date===day()).at(-1);
  const h=k==='blackjack'?l.hand:l.openExtras?.[k],base=!Object.hasOwn(extraLabels,k),available=balance(l);
  const status=inMotion?'Giocata in corso':h?'Posta in gioco '+chips(h.stake):last?'Ultimo premio '+chips(last.returned):'Puntate aperte';
  const content=scene(k,l,h,last);
  return '<section class="playpanel lounge-game lounge-'+k+'"><div class="lounge-stage">'+content+'</div><div class="lounge-console">'+(k==='blackjack'?guests(h,last):'')+'<div class="lounge-status"><span>Saldo <b>'+chips(available)+'</b></span><span role="status">'+status+'</span></div>'+(base?baseControls(k,l,h):extraControls(k,h,last))+'</div></section>';
 }
 function rules(k){
  const terms=(items)=>items.map(([key,value])=>line(key,value)).join('');
  const rows={
   blackjack:[['Blackjack iniziale','2,5×'],['Mano vincente','2×'],['Parità di punteggio','1×']],
   baccarat:[['Punto','2×'],['Banco','1,95×'],['Pareggio','9×'],['Pareggio sulla posta Punto o Banco','1×']],
   slot:Physics.symbols.map((v,i)=>['Tre '+v,Physics.triples[i]+'×']).concat([['Primi due simboli uguali, terzo diverso','0,5×'],['Respin della Luna','1 coppia su '+Physics.SLOT.respin+': il terzo rullo rigira'],['Tre Lune','8 giri gratis, vincite ×2']]),
   poker:[['Scala reale','250×'],['Scala colore','50×'],['Poker','25×'],['Full','9×'],['Colore','6×'],['Scala','4×'],['Tris','3×'],['Doppia coppia','2×'],['Coppia di fanti o superiore','1×']],
   scratch:[['Premio massimo','5×'],['Restituzione della posta','1×'],['Biglietto vuoto','0×']],
   lotto:[['Uno dei 20 numeri estratti coincide con il tuo','4×']],
   sport:[['Vince la squadra scelta alla quota iniziale','1,88×'],['Cash-out','Importo visualizzato al momento della conferma']],
   orbita:[['Spicchio ombra','0×'],['Anello','1×'],['Corona','3×'],['Portelli bonus','3×, 7× o 14×']]
  };
  if(!Object.hasOwn(rows,k))return false;
  const descriptions={blackjack:'Il banco si ferma su tutti i 17. Puoi chiedere carta o stare. Sulle prime due carte puoi raddoppiare e ricevere una carta sola. Puoi anche puntare dietro un posto dalla distribuzione iniziale.',baccarat:'Scegli Punto, Banco o Pareggio. Il punteggio usa la cifra delle unità. La terza carta segue le regole del tavolo.',slot:'Conta la linea centrale dei tre rulli.',poker:'Trattieni le carte che vuoi conservare e premi Cambia e valuta. È disponibile un solo cambio.',scratch:'Prendi un biglietto e scopri il premio sotto la patina con il dito o il pulsante.',lotto:'Scegli un numero su 90. Il cesto ne estrae 20 distinti.',sport:'Scegli una squadra prima della partita. Puoi chiudere al cash-out disponibile o attendere il risultato.',orbita:'La ruota ha 24 spicchi. Quando si aprono i portelli, scegli uno dei tre per rivelare il premio.'};
  openModal('Regole e pagamenti',gameNames[k],'<p>'+descriptions[k]+'</p><div class="accountlines">'+terms(rows[k])+'</div><p>I moltiplicatori comprendono la fiche puntata. I pagamenti vengono arrotondati al centesimo di fiche.</p>'+btn('Torna al tavolo','close'));
  return true;
 }
 return {render,chips,rules};
})();
