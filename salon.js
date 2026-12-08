'use strict';
const isCardGame=k=>k==='blackjack'||k==='baccarat';
const sideNames={player:'Punto',bank:'Banco',tie:'Pareggio'};
let ticket=[],ticketPhase=null,rouletteView='track',radius=2,side='player',groupType='split',amountText={},lobbyFilter='all';
function lightningEnabled(){return s.rouletteVariant==='light'||(!!s.labSession?.lightningMode&&s.rouletteVariant!=='auto')}
function behindSeat(){const id=s.labSession?.followSeat;return Object.hasOwn(Tables.seatNames,id)?id:''}
function rememberTicket(){if(typeof ProRoulette!=='undefined')ProRoulette.remember()}
function changedTicket(before){
 const after=Tables.price(ticket);
 if(!before&&after&&typeof Theatre!=='undefined')ticketPhase=Theatre.phase();
 if(!after)ticketPhase=null;
 if(typeof liveStakeChange==='function')liveStakeChange(before,after);
}
function rouletteVariant(){
 const active=lightningEnabled();
 return '<div class="roulette-variant"><div role="group" aria-label="Variante della roulette">'+[['classic','Classica'],['light','Fulmini']].map(([id,label])=>'<button type="button" data-act="rvariant:'+id+'" aria-pressed="'+(active===(id==='light'))+'" '+(inMotion||ticket.length?'disabled':'')+'>'+label+'</button>').join('')+'</div><small>'+(ticket.length?'Variante fissata per le fiche sul tavolo.':active?'Tre numeri illuminati dopo la chiusura. Pieno ordinario 29:1 di utile.':'Ruota europea · Pieno 35:1 di utile.')+'</small></div>';
}
function lightningPanel(last,rolling=false){
 if(!last?.lightning)return '';
 return '<div class="bolt-reveal" aria-live="polite"><small>'+(rolling?'Puntate chiuse · Fulmini estratti':'Fulmini del giro · esito '+last.outcome)+'</small>'+last.lightning.map(l=>'<span'+(!rolling&&l.n===last.outcome?' class="struck"':'')+'><b>'+l.n+'</b> '+(30+l.extra)+'×</span>').join('')+'<small>Ritorno lordo sul pieno</small></div>';
}
function blackjackSeats(hand,last){
 const followed=hand?.behind||behindSeat(),results={win:'Ha vinto',lose:'Ha perso',push:'Pari',natural:'Blackjack'};
 const cards=Object.entries(Tables.seatNames).map(([id,name],i)=>{
  const seat=!hand&&last?.peers?.find(p=>p.id===id),main=!hand&&last?.behind===id?last.outcome:null;
  const faces=main?.player||seat?.cards;
  return '<button class="guest-seat" style="--seat-tint:'+['#9ed7cb','#e9b98d','#b7ace8'][i]+'" data-act="bjseat:'+id+'" aria-pressed="'+(followed===id)+'" '+(hand||inMotion?'disabled':'')+'><span class="guest-portrait" aria-hidden="true"><i></i><b></b></span><strong>'+name+'</strong><small>'+(faces?esc(results[main?.type||seat.result])+' · '+Tables.points(faces):'Al tavolo')+'</small></button>';
 }).join('');
 return '<div class="bj-guests"><div><b>I posti al tavolo</b><small>Giocatori simulati</small></div><div class="guest-grid">'+cards+'</div><button class="own-hand" data-act="bjseat:main" aria-pressed="'+(!followed)+'" '+(hand||inMotion?'disabled':'')+'>Gioca la tua mano</button><p>'+(followed?'Punti dietro '+Tables.seatNames[followed]+'. La sua mano segue la strategia di base e può raddoppiare se il saldo basta.':'Tocca un posto per puntare dietro quella persona. Ogni posto usa le stesse regole.')+'</p></div>';
}
function resetTables(){RoomSound.reset();selectedStack='';ticket=[];ticketPhase=null;amountText={};stakes={roulette:100,slot:200,blackjack:200,baccarat:200};side='player'}
const linkBtn=(name,action,cls='ghost')=>btn(name,action,cls);
function lobbyIntro(reason){
 const art=(k,tag,description,v)=>'<button class="salon-game '+k+(v?' salon-v-'+v:'')+'" data-act="'+(v?'rv:'+v:k==='roulette'?'rv:classic':'table:'+k)+'"><span class="salon-art"><img alt="" src="'+(v?'media/roulette-'+v:{roulette:'media/wheel-studio',slot:'media/slot-room',video:'media/aurora-temple',pioggia:'media/pioggia-bg'}[k]||'art/'+k)+'.webp"></span><span class="salon-info"><small>'+tag+'</small><strong>'+(v==='auto'?'OUTPLAY Roulette Auto':v==='light'?'OUTPLAY Roulette Fulmini':gameNames[k])+'</strong><span>'+description+'</span></span></button>';
 const chips=[['all','Tutti i giochi'],['cards','Carte'],['wheel','Roulette'],['reels','Slot']].map(([id,l])=>'<button data-act="filter:'+id+'" aria-pressed="'+(lobbyFilter===id)+'">'+l+'</button>').join('');
 const catalog=[['blackjack','cards','CARTE · 6 MAZZI','Carta, stai o raddoppia'],['video','reels','VIDEO SLOT · 5 RULLI','Linee, giri gratis e jackpot'],['pioggia','reels','VIDEO SLOT · PAGA OVUNQUE','Cascate, moltiplicatori e compra bonus'],['baccarat','cards','CARTE · 8 MAZZI','Punto, Banco e Pareggio'],['roulette','wheel','LIVE · ZERO SINGOLO','Croupier dal vivo, pieni e settori'],['roulette','wheel','AUTOMATICA · 24 ORE','Senza croupier, un giro ogni 30 secondi','auto'],['roulette','wheel','LIVE · MOLTIPLICATORI','Numeri fortunati fino a 500×','light'],['slot','reels','SLOT CLASSICA · 3 RULLI','Respin e giri gratis']];
 return '<div class="salon-intro"><div><div class="kicker">OUTPLAY / LABORATORIO</div><h1>La sala giochi<span>.</span></h1></div>'+badge(ic('lock')+' Solo denaro virtuale')+'</div>'+
 (reason?'<div class="blockedline">'+ic('shield')+' '+esc(reason)+'</div>':'')+
 '<section class="featuretable"><div class="featureart"></div><div class="featurecopy"><div class="featuremark">♢ &nbsp; TAVOLO EUROPEO</div><h2>OUTPLAY <em>Roulette</em></h2><p>Componi la puntata sul panno o scegli un settore sul circuito della ruota.</p>'+btn('Entra al tavolo','rv:classic','goldbtn')+'</div></section>'+
 '<div class="cataloghead"><h2>I tavoli</h2><div class="catalogfilters">'+chips+'</div></div><div class="salon-catalog">'+catalog.filter(x=>lobbyFilter==='all'||x[1]===lobbyFilter).map(([k,,tag,d,v])=>art(k,tag,d,v)).join('')+'</div>';
}
function rouletteExplanation(r){
 const ns=new Set(r.tickets.flatMap(t=>t.parts.flatMap(([numbers])=>numbers)));
 return (r.lightning?'Variante Fulmini. I pieni ordinari restituiscono 30×, quelli illuminati seguono i moltiplicatori estratti. ':'')+'È uscito '+resultLabel(r)+'. La tua disposizione copriva '+ns.size+' caselle su 37. Le combinazioni coperte dal numero uscito vengono pagate singolarmente, con la posta inclusa nel ritorno.';
}
function ticketReceipt(r){
 return '<details class="slip-detail"><summary>Ripartizione della puntata</summary>'+ticketGroups(r.tickets).map(({item:t,count,amount})=>'<b>'+esc(t.name)+(count>1?' ×'+count:'')+' · '+money(amount)+'</b><div class="accountlines">'+t.parts.map(([ns,w])=>line(ns.join('/')+' · '+money(count*w*t.unit),money(Tables.lightning.part(ns,count*w*t.unit,r.outcome,r.lightning)))).join('')+'</div>').join('')+'</details>';
}
function cardResult(r){
 const o=r.outcome;return r.game==='blackjack'?(r.behind?(Tables.seatNames[r.behind]||'Posto simulato'):'Tu')+' '+Tables.points(o.player)+' · Banco '+Tables.points(o.bank):'Punto '+Tables.baccaratTotal(o.player)+' · Banco '+Tables.baccaratTotal(o.bank)+' · '+sideNames[o.winner];
}
function cardExplanation(r){
 const o=r.outcome,listing=cs=>cs.map(Tables.cardName).join(' ');
 if(r.game==='baccarat'){
  const p=Tables.baccaratTotal(o.player.slice(0,2)),b=Tables.baccaratTotal(o.bank.slice(0,2));
  const draws=o.naturalHand?'Naturale di 8 o 9: entrambe le mani si fermano.':('Punto parte da '+p+(o.player.length===3?' e pesca '+Tables.cardName(o.player[2]):' e sta')+'. Banco parte da '+b+(o.bank.length===3?' e pesca '+Tables.cardName(o.bank[2]):' e sta')+' secondo la tabella della terza carta.');
  const payment=o.winner==='tie'&&r.bet!=='tie'?'Pareggio: la puntata sul lato è restituita.':o.winner!==r.bet?'Il lato scelto perde la posta.':r.bet==='bank'?'Il Banco paga 0,95 a 1 di utile dopo la commissione del 5%.':r.bet==='tie'?'Il Pareggio paga 8 a 1 di utile.':'Punto paga 1 a 1 di utile.';
  return 'Hai scelto '+sideNames[r.bet]+'. '+draws+' Punto: '+listing(o.player)+'. Banco: '+listing(o.bank)+'. '+payment;
 }
 const act={hit:'carta',stand:'stai',double:'raddoppio'};
 const why=o.type==='natural'?'Blackjack naturale: utile di 3 a 2.':o.type==='push'?'Pareggio: la posta torna al saldo.':Tables.points(o.player)>21?'Hai superato 21: perdi subito la posta.':Tables.natural(o.bank)?'Il banco ha un blackjack naturale.':Tables.points(o.bank)>21?'Il banco ha superato 21: la tua mano vince alla pari.':o.type==='win'?'Il tuo punteggio supera quello del banco: vinci alla pari.':'Il banco ha il punteggio più alto: la posta è persa.';
 return (r.behind?'Hai puntato dietro '+Tables.seatNames[r.behind]+'. Mano: ':'La tua mano: ')+listing(o.player)+'. Banco: '+listing(o.bank)+'. '+(o.actions.length?'Decisioni: '+o.actions.map(a=>act[a]).join(', ')+'. ':'')+why;
}
function tableRules(k){
 const content={
 roulette:'<p>Ruota europea a zero singolo. Ogni fiche ha un ritorno lordo pari a 36 diviso il numero di caselle coperte quando esce un numero vincente. In modalità Classica il ritorno medio è 36/37 della posta.</p><div class="accountlines">'+line('Pieno · cavallo · terzina','36× · 18× · 12×')+line('Carré · sestina','9× · 6×')+line('Colonna o dozzina · chance semplice','3× · 2×')+'</div><h3>Chiamate sul circuito</h3>'+Object.values(Tables.sectors).map(t=>'<p class="ruleline"><b>'+t.name+'</b> · '+t.parts.map(([n,w])=>w+' × '+n.join('/')).join(', ')+'</p>').join('')+'<h3>Variante Fulmini</h3><p>Un pieno ordinario paga 29 a 1 di utile. Dopo la chiusura vengono estratti tre numeri distinti. Per ciascuno si estrae con la stessa probabilità un ritorno lordo di 67, 104 o 141 volte la posta. La riduzione e il bonus riguardano anche le singole fiche sui pieni dei settori. Tutte le altre combinazioni conservano il pagamento classico. Il ritorno medio resta 36/37 (97,30%): 30 + (3/37 × 74) = 36 volte la posta quando il pieno esce, in media.</p><p>Per i vicini di un numero, scegli il raggio e poi tocca il numero sul circuito. Una fiche va sul numero e una su ciascun vicino. Il costo è visibile prima della conferma.</p>',
 blackjack:'<p>Sei mazzi rimescolati a ogni mano. Asso da 1 o 11, figure da 10. Il banco controlla subito il naturale e sta su ogni 17, incluso il 17 morbido. Obiettivo: superare il banco senza oltrepassare 21.</p><div class="accountlines">'+line('Blackjack naturale','Utile 3:2')+line('Vittoria ordinaria','Utile 1:1')+line('Pareggio','Posta restituita')+'</div><p>Puoi chiedere carta o stare. Con le prime due carte puoi raddoppiare, se il saldo lo permette: aggiungi la stessa posta e ricevi una sola carta. Variante a mano unica, senza split, resa o assicurazione. La mano aperta resta disponibile anche se chiudi l’app. Puoi puntare dietro uno dei tre giocatori simulati. I loro nomi identificano posti equivalenti: condividono il banco e seguono la stessa strategia di base. Le loro carte restano coperte fino alla fine. La posta dietro raddoppia solo con saldo sufficiente.</p>',
 baccarat:'<p>Otto mazzi rimescolati a ogni mano. Asso da 1, figure e dieci da 0. Conta l’ultima cifra della somma. Vince la mano più vicina a 9. Un naturale iniziale di 8 o 9 ferma entrambe le mani.</p><div class="accountlines">'+line('Punto · Banco · Pareggio','Utile 1:1 · 0,95:1 · 8:1')+line('Pareggio su Punto o Banco','Posta restituita')+'</div><p>Punto pesca con 0–5, sta con 6–7. Se Punto sta, Banco pesca con 0–5. Se Punto pesca, Banco decide in base al valore della sua terza carta.</p><div class="accountlines">'+line('Banco 0–2','Pesca sempre')+line('Banco 3','Pesca salvo terza carta 8')+line('Banco 4','Pesca con terza carta 2–7')+line('Banco 5','Pesca con terza carta 4–7')+line('Banco 6','Pesca con terza carta 6–7')+line('Banco 7','Sta')+'</div>'};
 openModal('Regole del tavolo',gameNames[k],'<div class="rulebook">'+content[k]+'<p class="note">Pagamenti simulati arrotondati al centesimo più vicino.</p></div>');
}
function boardButton(b,l,c=''){
 const spec=Tables.simple(b),covered=/^\d+$/.test(b)&&ticket.some(t=>t.parts.some(([ns])=>ns.includes(+b))),direct=ticket.filter(t=>t.name===spec.name),amount=direct.reduce((sum,t)=>sum+Tables.cost(t),0);
 const buttonChip=!/^\d+$/.test(b)&&amount?'<span class="button-chip" aria-hidden="true"><i></i><b>'+stackAmount(amount)+'</b><small>€</small></span>':'';
 return '<button class="pick '+c+(covered?' covered':'')+(amount?' chosen':'')+'" data-act="tile:'+b+'" aria-label="'+esc(spec.name)+(amount?' · '+money(amount):'')+'">'+l+buttonChip+'</button>';
}
function feltBoard(){
 const nums=Array.from({length:36},(_,i)=>(i%12)*3+3-Math.floor(i/12)),stacks=circuitStacks(ticket);
 return '<div class="felt-grid"><div class="betboard"><div class="zero">'+boardButton('0','0','green')+'</div><div class="numbergrid">'+nums.map(n=>boardButton(String(n),n,Physics.color(n))).join('')+'</div><div class="cols">'+[3,2,1].map(n=>boardButton('col'+n,'2:1')).join('')+'</div></div>'+feltChipLayer(stacks)+'</div><div class="dozens">'+['d1','d2','d3'].map(b=>boardButton(b,Physics.names[b])).join('')+'</div><div class="outside">'+['low','even','red','black','odd','high'].map(b=>boardButton(b,Physics.names[b],b)).join('')+'</div><div class="groupchoice"><label>Combinazione <select id="group-type">'+[['split','Cavallo'],['street','Terzina'],['corner','Carré'],['six','Sestina']].map(([v,t])=>'<option value="'+v+'" '+(v===groupType?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Numeri <select id="group-nums">'+Tables.groups(groupType).map(ns=>'<option value="'+ns.join('-')+'">'+ns.join(' / ')+'</option>').join('')+'</select></label>'+btn('Aggiungi','addgroup','ghost')+'</div>';
}
let orphanMode='orphans';
function trackSVG(){
 const stacks=circuitStacks(ticket);
 const L=188,R=45,length=2*L+2*Math.PI*R,step=length/37;
 function xy(dist,off){const z=((dist+L+Math.PI*R/2-step/2)%length+length)%length,r=R+off;
  if(z<L)return [72+z,69-r];if(z<L+Math.PI*R){const a=(z-L)/R-Math.PI/2;return [260+r*Math.cos(a),69+r*Math.sin(a)]}
  if(z<2*L+Math.PI*R)return [260-(z-L-Math.PI*R),69+r];
  const a=(z-2*L-Math.PI*R)/R+Math.PI/2;return [72+r*Math.cos(a),69+r*Math.sin(a)]}
 const arcColors={voisins:'#cfac61',tiers:'#69aaad',orphans:'#bb83ad'};
 const bands=Physics.order.map((v,i)=>{
  const key=Object.keys(arcColors).find(k=>Tables.sectors[k].parts.some(([ns])=>ns.includes(v)));
  const edge=off=>Array.from({length:6},(_,j)=>xy((i+j/5)*step,off));
  const pts=[...edge(-11),...edge(-15).reverse()];
  return '<polygon pointer-events="none" fill="'+arcColors[key]+'" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>';
 }).join('');
 const zones=[['tiers','TIERS',52,50], [orphanMode,'ORFANELLI',103,65], ['voisins','VOISINS',169,61], ['zero','ZERO',231,49]];
 const calls=zones.map(([key,label,x,width])=>{
  const spec=Tables.sectors[key],cost=Tables.cost({...spec,unit:1});
  const active=ticket.some(t=>t.name===spec.name);
  return '<g class="track-zone '+(active?'occupied':'')+'" tabindex="0" role="button" data-act="tile:'+key+'" aria-label="'+esc(spec.name)+' · '+cost+' fiche"><rect x="'+x+'" y="53" width="'+width+'" height="32" rx="5"/><text x="'+(x+width/2)+'" y="67">'+label+'</text><text class="zone-cost" x="'+(x+width/2)+'" y="78">'+cost+' fiche</text></g>';
 }).join('');
 return '<svg class="racetrack" viewBox="0 0 332 138" aria-label="Circuito dei numeri in ordine fisico">'+Physics.order.map((v,i)=>{const a=i*step,b=(i+1)*step,coords=[...Array.from({length:6},(_,j)=>xy(a+(b-a)*j/5,11)),...Array.from({length:6},(_,j)=>xy(b-(b-a)*j/5,-11))];const [x,y]=xy((a+b)/2,0);return '<g tabindex="0" role="button" aria-label="Vicini del '+v+'" data-act="neighbour:'+v+'"><polygon class="'+Physics.color(v)+(ticket.some(t=>t.parts.some(([ns])=>ns.includes(v)))?' covered':'')+'" points="'+coords.map(p=>p.join(',')).join(' ')+'"/><text x="'+x+'" y="'+(y+3.4)+'">'+v+'</text></g>'}).join('')+bands+calls+drawCircuitChips(stacks,xy,step)+'</svg>'+chipLegend(stacks);
}
function racetrack(){
 return trackSVG()+'<div class="track-options"><label>Orfanelli <select id="orphan-mode"><option value="orphans">À cheval</option><option value="pleins" '+(orphanMode==='pleins'?'selected':'')+'>En plein</option></select></label><label>Vicini per lato <select id="radius">'+[1,2,3,4,5,6,7,8,9].map(n=>'<option '+(n===radius?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>';

}
function cardFace(c){
 if(c==null)return '<span class="deck-back" aria-label="Carta coperta"><i>R</i></span>';
 const suit=Tables.suits[Math.floor(c/13)],rank=Tables.faces[c%13];return '<span class="face-card '+('♥♦'.includes(suit)?'ruby':'')+'" aria-label="'+Tables.cardName(c)+'"><small>'+rank+'<i>'+suit+'</i></small><b>'+suit+'</b><em>'+rank+'</em></span>';
}
function feltCards(k,hand,last){
 let p=[],b=[],hidden=false;
 if(k==='blackjack'&&hand){p=hand.player;b=[hand.bank[0],null];hidden=true}else if(last){p=last.outcome.player;b=last.outcome.bank}
 const pts=k==='blackjack'?Tables.points:Tables.baccaratTotal;
 function seat(name,cs,hide){return '<div class="seat"><div class="seatname">'+name+(cs.length?' <b>'+(hide?pts([cs[0]]):pts(cs))+'</b>':'')+'</div><div class="hands">'+(cs.length?cs.map(cardFace).join(''):cardFace(null)+cardFace(null))+'</div></div>'}
 return '<div class="felt-stage '+k+'"><span class="table-imprint">OUTPLAY <i>♢</i> '+(k==='blackjack'?'BLACKJACK':'PUNTO BANCO')+'</span><div class="card-seats">'+seat(k==='blackjack'?(hand?.behind||(!hand&&last?.behind)?'Mano di '+Tables.seatNames[hand?.behind||last.behind]:'La tua mano'):'Punto',p,false)+seat('Banco',b,hidden)+'</div></div>';
}
function stakeEditor(k){
 const val=amountText[k]??String(stakes[k]/100).replace('.',',');
 return '<div class="stake-entry"><label>'+(k==='roulette'?'Valore della fiche':'Puntata libera')+'<span><input id="free-amount" type="text" inputmode="decimal" maxlength="14" autocomplete="off" value="'+esc(val)+'" aria-label="Importo in euro virtuali"> €</span></label><div class="chiprack">'+[1,2,5,10].map((n,i)=>'<button class="casino-chip c'+i+'" data-act="denom:'+n+'" aria-label="Imposta '+n+' euro">'+n+'</button>').join('')+'</div></div>';
}
function ticketGroups(items){
 const groups=new Map();
 items.forEach((item,index)=>{
  const key=JSON.stringify([item.name,item.parts,item.unit]);
  const group=groups.get(key)||{item,count:0,amount:0,lastIndex:index};
  group.count++;group.amount+=Tables.cost(item);group.lastIndex=index;
  groups.set(key,group);
 });
 return [...groups.values()];
}
function basket(){
 if(!ticket.length)return '';
 const rows=ticketGroups(ticket).map(({item,count,amount,lastIndex})=>{
  const label=esc(item.name),unitCost=money(Tables.cost(item));
  return '<li class="slip-position"><span class="slip-quantity">×'+count+'</span><span class="slip-name">'+label+'<small>'+unitCost+' per puntata</small>'+((item.parts.length>1)?'<small>'+item.parts.map(([ns,w])=>w+'× '+ns.join('/')).join(' · ')+'</small>':'')+'</span><strong>'+money(amount)+'</strong><button class="slip-minus" data-act="unbet:'+lastIndex+'" aria-label="Rimuovi una puntata da '+unitCost+' su '+label+'" '+(inMotion?'disabled':'')+'>−</button></li>';
 }).join('');
 return '<section class="compact-slip" aria-label="Riepilogo delle puntate"><div class="tickettitle"><b>Sul tavolo</b><button class="textbtn" data-act="unbet:all" '+(inMotion?'disabled':'')+'>Svuota</button></div><ul>'+rows+'</ul></section>';
}
function lastRouletteSlip(){
 return ledger().rows.findLast(r=>r.game==='roulette'&&r.tickets?.length)?.tickets||[];
}
function scaleRoulette(double){
 if(page!=='roulette'||inMotion)return;
 if(!double&&ticket.length)return;
 const source=ticket.length?ticket:lastRouletteSlip();
 if(!source.length)return;
 const factor=double?2:1,amount=Tables.price(source)*factor;
 if(!Number.isSafeInteger(amount)||amount>balance()){notify('Il totale supera il saldo virtuale disponibile.');return}
 const before=Tables.price(ticket);rememberTicket();ticket=source.map(t=>({...t,unit:t.unit*factor}));changedTicket(before);selectedStack='';draw();
}
function rouletteStats(rows){
 const spins=rows.filter(r=>r.game==='roulette'),n=spins.length;
 const frequencies=Array(37).fill(0),counts={red:0,black:0,green:0};
 for(const r of spins){frequencies[r.outcome]++;counts[Physics.color(r.outcome)]++}
 const legend=[['red','Rosso'],['black','Nero'],['green','Zero']].map(([color,label])=>'<div><i class="'+color+'"></i>'+label+' <b>'+counts[color]+'</b></div>').join('');
 const bars=Object.entries(counts).map(([k,v])=>'<i class="'+k+'" style="width:'+(n?100*v/n:0)+'%"></i>').join('');
 const cells=frequencies.map((v,i)=>'<span><b>'+i+'</b> '+v+'×</span>').join('');
 return '<section class="wheel-stats"><header><b>Statistiche di oggi</b><small>'+n+' giri</small></header><div class="stats-bar">'+bars+'</div><div class="stats-legend">'+legend+'</div><details><summary>Frequenza dei 37 numeri</summary><div class="stats-grid">'+cells+'</div></details></section>';
}
function rouletteDock(unread,latest){
 const total=Tables.price(ticket),pending=unread&&!inMotion;
 const label=inMotion?'Giro in corso…':pending?'Apri il resoconto':'Gira la ruota';
 const status=!total&&!pending&&!inMotion?'<small>Scegli un numero o un settore</small>':'';
 const hasPrevious=lastRouletteSlip().length>0;
 const edit='<div class="repeat-actions"><button data-act="repeat" '+(inMotion||pending||ticket.length||!hasPrevious?'disabled':'')+'>Ripeti ultima</button><button data-act="double-slip" '+(inMotion||pending||(!total&&!hasPrevious)?'disabled':'')+'>Raddoppia ×2</button></div>';
 const action=pending?'report:'+latest.id:'wager';
 return '<section class="roulette-dock" aria-label="Comandi della roulette"><div class="dock-content"><div class="dock-amount"><span>Totale sul tavolo</span><strong aria-live="polite">'+money(total)+'</strong>'+status+'</div>'+edit+'<button class="spin-button" data-act="'+action+'" '+(inMotion||(!total&&!pending)?'disabled':'')+'><span aria-hidden="true">↻</span>'+label+'</button></div></section>';

}
function gamePage(k){
 const l=ledger(),rows=todayRows(),t=Physics.totals(rows),last=rows.filter(r=>r.game===k).at(-1),latest=rows.at(-1),unread=latest?.game===k&&needsReview(l,latest),h=k==='blackjack'?l.hand:null;
 const bal=capital()+t.net,reserved=reservedStakes(l);
 const stage=isCardGame(k)?feltCards(k,h,last):TableRoom.stage(k,last);
 let controls='';
 if(h){
 const tag=h.id+','+h.version+',';
 controls='<div class="tickettitle"><b>Mano in corso</b><span>Posta '+money(h.stake)+'</span></div><div class="handactions">'+btn('Carta','bj:'+tag+'hit','primary')+btn('Stai','bj:'+tag+'stand','ghost')+(h.player.length===2&&balance(l,h.date)>=h.stake?btn('Raddoppia','bj:'+tag+'double','ghost'):'')+'</div>';
 }else{
 controls=stakeEditor(k);
 if(k==='roulette'){
  controls=rouletteVariant()+'<div class="betting-status"><b><i></i>'+(inMotion?'PUNTATE CHIUSE':'PUNTATE APERTE')+'</b><span>Le fiche sul tappeto mostrano dove e quanto stai puntando</span></div><div class="table-felt">'+feltBoard()+'</div>'+stakeEditor(k)+'<details class="sector-drawer" '+(rouletteView==='track'?'open':'')+'><summary>Circuito e settori</summary>'+racetrack()+'</details>'+basket();
 }
 if(k==='baccarat')controls+='<div class="bet-sides">'+Object.entries(sideNames).map(([key,title])=>'<button data-act="side:'+key+'" aria-pressed="'+(key===side)+'">'+title+' <small>'+({player:'1:1',bank:'0,95:1',tie:'8:1'}[key])+'</small></button>').join('')+'</div>';
 if(k!=='roulette'){
  if(unread&&!inMotion)controls+=btn('Leggi l’ultima puntata','report:'+latest.id,'primary place');
  else controls+='<button class="primary place" data-act="wager" '+(inMotion?'disabled':'')+'>'+(inMotion?'Risoluzione in corso…':k==='slot'?'Avvia i rulli':'Distribuisci le carte')+'</button>';
 }
 }
 if(k==='blackjack')controls=blackjackSeats(h,last)+controls;
 const wheelLayout=k==='roulette'&&!h;
 const settledRows=inMotion?rows.slice(0,-1):rows;
 const recent=settledRows.filter(r=>r.game==='roulette').slice(-9).reverse();
 const history=recent.length?'<div class="table-history"><span>Ultimi esiti</span>'+recent.map(r=>'<b class="'+Physics.color(r.outcome)+'">'+r.outcome+'</b>').join('')+'</div>':'';
 const theatre=wheelLayout?'<div class="table-studio"><div class="wheel-seat">'+stage+lightningPanel(last,inMotion)+history+rouletteStats(settledRows)+'</div><div class="bet-seat">'+controls+'</div></div>'+RoomSound.controls():stage+RoomSound.controls();
 return '<div class="studio-heading game-heading"><div><div class="kicker">SALA GIOCHI / TAVOLO VIRTUALE</div><h1>'+gameNames[k]+'</h1></div>'+btn('Esci dal tavolo','exitgame','ghost')+'</div><div class="play-layout '+(wheelLayout?'roulette-layout':'')+'"><section class="playpanel">'+theatre+'<div class="controls">'+(wheelLayout?'':controls)+mobileObservation(last)+'<div class="control-foot">'+btn('Regole e pagamenti','rules:'+k,'textbtn')+btn(ic('hand')+' Fai una pausa','impulse','textbtn')+'</div></div></section><aside class="ledgerpanel"><div class="kicker">BILANCIO DI OGGI</div><h2>'+money(bal-reserved)+'</h2><p>Saldo virtuale disponibile</p><div class="accountlines">'+line('Credito assegnato',money(capital()))+line('Posta in mano aperta',money(reserved))+line('Totale puntato e regolato',money(t.stake))+line('Totale restituito',money(t.returned))+line('Risultato netto regolato',signed(t.net))+'</div><h3>Ultima puntata</h3>'+(last?'<p>'+esc(resultLabel(last))+' · '+signed(last.returned-last.stake)+'</p>'+btn('Rileggi la spiegazione','report:'+last.id,'textbtn'):'<p>Il dettaglio dell’esito apparirà a mano conclusa.</p>')+'<div class="buttons">'+btn('Tutti i movimenti','history','ghost')+'</div></aside></div>'+(k==='roulette'&&!h?rouletteDock(unread,latest):'');
}
function currentUnit(k){
 const n=Tables.parseMoney(amountText[k]??String(stakes[k]/100));if(n==null){notify('Inserisci un importo positivo con al massimo due decimali.');return null}return n;
}
function addTicket(spec){
 if(inMotion)return;
 const unit=currentUnit('roulette');if(!unit)return;
 const item={name:spec.name,parts:spec.parts,unit},total=Tables.price(ticket)+Tables.cost(item);
 if(!Number.isSafeInteger(total)||total>balance()){notify('Il costo totale supera il saldo virtuale disponibile.');return}
 const before=Tables.price(ticket);rememberTicket();selectedStack='';ticket.push(item);changedTicket(before);draw();RoomSound.chip();
}
function persist(l){localStorage.setItem(ledgerKey,JSON.stringify(l))}
async function transact(action,token){
 if(inMotion||!isGame(page))return;
 const game=page,isDecision=action!=='new',amount=game==='roulette'?Tables.price(ticket):isDecision?null:currentUnit(game);if(!isDecision&&!amount)return;
 const slip=ticket.slice(),bet=side,fulmini=lightningEnabled(),follow=behindSeat();
 const openingPhase=game==='roulette'&&ticketPhase|| (typeof Theatre!=='undefined'?Theatre.phase():null);
 inMotion=true;
 try{
  const result=await withLedger(()=>{
   s=read();if(!s.adult||page!==game)return {error:'Riapri il tavolo per riprendere la sessione.'};activateSession(game);
   const l=ledger(),rows=l.rows.filter(r=>r.date===day()),last=rows.at(-1),available=balance(l);let row;
   if(isDecision){
    const h=l.hand;if(!h||game!=='blackjack'||token!==h.id+','+h.version)return {error:'La mano è stata aggiornata. Controlla le carte sul tavolo.'};
    const funds=balance(l,h.date);
    if(action==='double'&&(h.player.length!==2||funds<h.stake))return {error:'Il raddoppio non è disponibile per questa mano.'};
    const full=BjStrategy.evaluate(h.player,h.bank[0],h.player.length===2);
    const availableDouble=h.player.length===2&&funds>=h.stake;
    const bestAvailable=Math.max(full.values.stand,full.values.hit,availableDouble?full.values.double:-Infinity);
    if(h.choiceCost==null&&h.actions.length)h.partialCost=true;
    h.choiceCost=(h.choiceCost||0)+h.stake*Math.max(0,bestAvailable-full.values[action]);
    h.creditCost=(h.creditCost||0)+h.stake*Math.max(0,full.values[full.best]-bestAvailable);
    const initialStake=h.stake;
    row=Tables.playBJ(h,action);
    if(row){if(h.phase)row.phase=h.phase;Object.assign(row,{unit:initialStake,choiceCost:h.choiceCost,creditCost:h.creditCost,partialCost:!!h.partialCost});Tables.finishPeers(row,h);delete l.hand}
   }else{
    if(l.hand&&game==='blackjack')return {error:'Completa prima la mano aperta di blackjack.'};
    if(last?.game===game&&needsReview(l,last))return {pending:last.id};
    if(!Number.isSafeInteger(amount)||amount<=0||amount>available)return {error:'La puntata supera il saldo disponibile.'};
    const base={id:crypto.randomUUID(),date:day(),time:Date.now(),game,stake:amount};
    if(game==='roulette'){
     const lights=fulmini?Tables.lightning.draw():null,n=Physics.random(37),straights=Tables.lightning.straights(slip);
     row={...base,bet:'ticket',tickets:slip,outcome:n,returned:Tables.lightning.pay(slip,n,lights),straightExposure:straights.reduce((a,b)=>a+b,0)};
     if(lights)row.lightning=lights;
     if(!straights[n]&&row.returned<amount){
      const near=Tables.lightning.nearNumbers(straights,n);if(near.length){row.near=true;row.nearNumbers=near}
     }
    }else if(game==='baccarat'){row={...base,bet,...Tables.baccarat(amount,bet)}}
    else if(game==='blackjack'){
     const hand=Tables.startBJ(amount);Tables.sitPeers(hand,follow);
     if(follow)row=Tables.followSeat(hand,available);
     else if(Tables.natural(hand.player)||Tables.natural(hand.bank))row=Tables.finishPeers(Tables.finishBJ(hand),hand);
     else {hand.session=s.labSession.id;if(openingPhase)hand.phase=openingPhase;l.hand=hand}
    }
    else row=Physics.settle('slot','line',amount);
   }
   const prior=rows.filter(r=>r.game===game).at(-1);if(row){if(!isDecision&&openingPhase)row.phase=openingPhase;row.session=s.labSession?.id;markFeedback(l,row);l.rows.push(row);}persist(l);return {row,prior,active:!row};
  });
  if(result.error||result.pending){inMotion=false;draw();if(result.pending)showReport(result.pending);else notify(result.error);return}
  if(result.active){inMotion=false;RoomSound.paper(-.15);draw();return}
  let ms=TableRoom.spinDuration(game);
  if(game==='roulette'&&typeof ProRoulette!=='undefined')ProRoulette.begin(result.row,result.prior,ms);
  TableRoom.start(result.row,result.prior);draw();
  if(game==='blackjack'&&typeof BjLive!=='undefined'&&BjLive.busy())ms=BjLive.busy()+900;
  if(game==='slot'&&typeof SlotLive!=='undefined'){SlotLive.settledRow(result.row);if(SlotLive.busy())ms=SlotLive.busy()+120}
  setTimeout(()=>{inMotion=false;if(game==='roulette'){ticket=[];ticketPhase=null;selectedStack='';if(typeof ProRoulette!=='undefined')ProRoulette.finish(result.row)}draw();showRoundNotice(result.row)},ms);
  if(game==='roulette'&&page===game){
   const wheel=document.querySelector('.room-scene'),box=wheel?.getBoundingClientRect();
   if(box&&(box.bottom<=0||box.top>=window.innerHeight))wheel.scrollIntoView({block:'center',behavior:'auto'});
  }
 }catch{inMotion=false;draw();notify('Impossibile salvare la mano. Verifica lo spazio disponibile nel browser.')}
}
function tableAction(a,v){
 switch(a){
 case 'rvariant':if(page==='roulette'&&s.labSession&&!inMotion&&!ticket.length){s.labSession.lightningMode=v==='light';s.rouletteVariant=v==='light'?'light':'classic';save();draw()}return true;
 case 'bjseat':if(page==='blackjack'&&s.labSession&&!inMotion&&!ledger().hand&&(v==='main'||Object.hasOwn(Tables.seatNames,v))){s.labSession.followSeat=v==='main'?'':v;save();draw()}return true;
 case 'roomsound':RoomSound.toggle();return true;
 case 'stackinfo':selectedStack=selectedStack===v?'':v;draw();document.querySelector('[data-act="stackinfo:'+v+'"]')?.focus();return true;
 case 'rv':if(!inMotion){s.rouletteVariant=['auto','light'].includes(v)?v:'classic';if(s.labSession?.game==='roulette')s.labSession.lightningMode=v==='light';save();go('roulette')}return true;
 case 'filter':lobbyFilter=v;draw();return true;
 case 'denom':if(!inMotion){stakes[page]=Number(v)*100;amountText[page]=v;draw()}return true;
 case 'mode':rouletteView=v;draw();return true;
 case 'tile':addTicket(Tables.simple(v));return true;
 case 'addgroup':addTicket(Tables.simple('grp-'+$('#group-nums').value));return true;
 case 'neighbour':addTicket(Tables.neighbours(+v,radius));return true;
 case 'unbet':if(!inMotion){const before=Tables.price(ticket);rememberTicket();if(v==='all')ticket=[];else ticket.splice(+v,1);changedTicket(before);draw()}return true;
 case 'side':side=v;draw();return true;
 case 'repeat':scaleRoulette(false);return true;
 case 'double-slip':scaleRoulette(true);return true;
 case 'wager':void transact('new');return true;
 case 'bj':{const [id,ver,action]=v.split(',');if(['hit','stand','double'].includes(action))void transact(action,id+','+ver);return true}
 default:return false;
 }
}
document.addEventListener('input',e=>{if(e.target.id==='free-amount')amountText[page]=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='orphan-mode'){orphanMode=e.target.value;draw()}if(e.target.id==='radius'){radius=Number(e.target.value);draw()}if(e.target.id==='group-type'){groupType=e.target.value;draw()}});
document.addEventListener('keydown',e=>{const el=e.target.closest('.racetrack g[data-act]');if(el&&(e.key===' '||e.key==='Enter')){e.preventDefault();tableAction(...el.dataset.act.split(':'))}});

document.addEventListener('toggle',e=>{if(e.target.matches?.('.sector-drawer')&&e.target.isConnected)rouletteView=e.target.open?'track':'felt'},true);
