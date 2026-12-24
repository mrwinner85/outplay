'use strict';

function circuitStacks(tickets){
 const stacks=new Map();
 for(const ticket of tickets){
  for(const [numbers,units] of ticket.parts){
   const key=numbers.join('-'),stack=stacks.get(key)||{key,numbers,amount:0,count:0,locations:new Set()};
   stack.amount+=ticket.unit*units;stack.count+=units;stack.locations.add(ticket.name);stacks.set(key,stack);
  }
 }
 return [...stacks.values()];
}
let noticeTimer;
function clearRoundNotice(){
 clearTimeout(noticeTimer);const box=document.querySelector('#round-notice');if(box)box.textContent='';
}
function showRoundNotice(row){
 LiveLab.outcome(row);
 if(!row||page!==row.game||lockRequired(page)||document.hidden||document.querySelector('#dialog').open||needsReview(ledger(),row))return;
 if(Theatre.active()&&Theatre.xray()&&typeof Controvoce!=='undefined')return;
 if(Theatre.active()&&!Theatre.xray()){
  if(['roulette','video','slot','blackjack'].includes(page))return;
  const box=document.querySelector('#round-notice');clearTimeout(noticeTimer);
  box.innerHTML='<div class="round-notice"><small>'+esc(gameNames[page])+'</small><strong>'+ (row.returned?'Accredito '+LoungeGames.chips(row.returned):'Nessun premio')+'</strong></div>';
  noticeTimer=setTimeout(clearRoundNotice,2300);return;
 }
 const delta=row.returned-row.stake,label=delta>0?'Guadagno netto':delta<0?'Perdita netta':'Pareggio';
 const box=document.querySelector('#round-notice');clearTimeout(noticeTimer);
 const why=row.signals?.length?LiveLab.note(row):'';
 box.innerHTML='<div class="round-notice"><small>'+esc(gameNames[row.game])+' · '+esc(resultLabel(row))+'</small><strong>'+label+' '+money(Math.abs(delta))+'</strong><span>Posta '+money(row.stake)+' · Accredito lordo '+money(row.returned)+'</span>'+(why?'<small class="notice-why">Controvoce · '+esc(why)+'</small>':'')+'</div>';
 noticeTimer=setTimeout(clearRoundNotice,why?7000:4200);
}

function feltPosition(numbers){
 const cell=n=>n===0?{x:3,y:50}:{x:6+((Math.floor((n-1)/3)+.5)*87/12),y:((n%3===0?0:n%3===2?1:2)+.5)*100/3};
 if(numbers.includes(0)){
  if(numbers.length===1)return cell(0);
  if(numbers.length===2){const other=cell(numbers.find(n=>n));return {x:6,y:other.y}}
  const nonzero=numbers.filter(Boolean).map(cell);
  return {x:6,y:nonzero.reduce((s,p)=>s+p.y,0)/nonzero.length};
 }
 const points=numbers.map(cell),columns=numbers.map(n=>Math.floor((n-1)/3));
 if(numbers.length===3&&new Set(columns).size===1)return {x:6+(columns[0]+1)*87/12,y:50};
 if(numbers.length===6&&new Set(columns).size===2)return {x:6+(Math.min(...columns)+1)*87/12,y:50};
 return {x:points.reduce((s,p)=>s+p.x,0)/points.length,y:points.reduce((s,p)=>s+p.y,0)/points.length};
}
function feltChipLayer(stacks){
 const occupied=new Map();
 const chips=stacks.filter(s=>s.numbers.length<=6).map(s=>{
  const at=feltPosition(s.numbers),spot=Math.round(at.x)+'-'+Math.round(at.y),lane=occupied.get(spot)||0;
  occupied.set(spot,lane+1);
  const value=stackAmount(s.amount),selected=selectedStack===s.key;
  return '<button class="felt-chip '+(selected?'selected':'')+'" style="--chip-x:'+(at.x+lane*2.7)+'%;--chip-y:'+(at.y+lane*5)+'%" data-act="stackinfo:'+s.key+'" aria-label="'+esc(stackName(s)+', '+s.count+(s.count===1?' fiche':' fiches')+', totale '+money(s.amount))+'"><i></i><strong>'+esc(value)+'</strong><small>€</small></button>';
 }).join('');
 return '<div class="felt-chip-layer" aria-label="Fiche disposte sul tappeto">'+chips+'</div>';
}
let selectedStack='';
function stackName(stack){return stack.numbers.length<=6?stack.numbers.join('/'):Array.from(stack.locations).join(', ')}
function stackAmount(cents){return (cents/100).toLocaleString('it-IT',{maximumFractionDigits:2})}
function drawCircuitChips(stacks,xy,step){
 const occupied=new Map(),fixed=stacks.filter(s=>s.numbers.length>6);
 return stacks.slice().sort((a,b)=>a.numbers.length-b.numbers.length).map(s=>{
  const ns=s.numbers,indices=ns.map(n=>Physics.order.indexOf(n));let at;
  if(ns.length>6){const i=fixed.indexOf(s);at=[100+(i%7)*20,43+Math.floor(i/7)*48]}
  else{
   const i=indices.reduce((best,n)=>(occupied.get(n)||0)<(occupied.get(best)||0)?n:best,indices[0]);
   const lane=occupied.get(i)||0;occupied.set(i,lane+1);at=xy((i+.5)*step,16+3*Math.min(lane,2));
  }
  const [x,y]=at,selected=selectedStack===s.key,ink=s.amount>=1000?'#38476e':s.amount>=500?'#305e49':s.amount>=100?'#8a3545':'#785c39';
  const lines=ns.length<=6||selected?indices.map(i=>{const [cx,cy]=xy((i+.5)*step,-8);return '<path d="M'+x+' '+y+' L'+cx+' '+cy+'" class="chip-lead '+(selected?'chosen':'')+'"/>'}).join(''):'';
  const value=stackAmount(s.amount),r=7.1,scale=value.length>4?.76:1;
  return lines+'<g class="track-chip" tabindex="0" role="button" aria-label="'+esc(stackName(s)+', '+s.count+(s.count===1?' fiche':' fiches')+', totale '+money(s.amount))+'" data-act="stackinfo:'+s.key+'" transform="translate('+x+' '+y+')"><title>'+esc(stackName(s)+' · '+money(s.amount))+'</title>'+
   (s.count>1?'<circle cy="2.3" r="'+r+'" fill="#473728" stroke="#e2bb8f" stroke-width=".6"/>':'')+
   '<circle r="'+r+'" fill="'+ink+'" stroke="'+(selected?'#fff5b4':'#d9b685')+'" stroke-width="1"/><circle r="5.9" fill="none" stroke="#f3e7d0" stroke-width="1.5" stroke-dasharray="2.6 2"/><text y="1.8" transform="scale('+scale+')">'+esc(value)+'</text></g>';
 }).join('')
}
function chipLegend(stacks){
 if(!stacks.length)return '';
 const sel=stacks.find(s=>s.key===selectedStack);
 return '<div class="chip-legend" aria-live="polite">'+(sel?'<b>'+esc(stackName(sel))+'</b> · '+sel.count+' '+(sel.count===1?'fiche':'fiches')+' · '+money(sel.amount)+' sul tavolo.':'Il valore al centro di ogni pila è la somma delle sue fiche. Tocca una pila per il dettaglio.')+'</div>';
}
function payoutHeadline(row){const d=row.returned-row.stake;
 return d>0?'Hai guadagnato '+money(d):d===0?'La puntata è in pareggio':row.returned>0?'Hai ricevuto un accredito e perso '+money(-d):'Hai perso '+money(-d);
}
function payoutPanel(row){
 const d=row.returned-row.stake;
 const text=d<0?'Perdita effettiva':'Guadagno effettivo';
 return '<div class="payout-result">'+esc(resultLabel(row))+'</div><div class="payout-pair"><div><span>Vincita dichiarata</span><strong>'+money(row.returned)+'</strong><small>Accredito lordo, posta inclusa</small></div><div class="'+(d<0?'minus':d>0?'plus':'flat')+'"><span>'+text+'</span><strong>'+signed(d)+'</strong><small>Variazione del saldo</small></div></div><div class="payout-formula">'+money(row.returned)+' restituiti − '+money(row.stake)+' puntati = <b>'+signed(d)+'</b></div>';
}
function sensoryNote(row){
 if(row.game==='slot')return 'I rulli si arrestano uno dopo l’altro. Le tre fermate rendono visibile, in tre momenti, un esito che il simulatore ha già estratto. La leva, il ritmo e il suono non cambiano la combinazione.';
 if(row.game==='roulette')return 'La pallina rallenta e attraversa diverse caselle. Nel simulatore il numero è già estratto prima dell’animazione. Il passaggio vicino a un tuo numero non modifica né la probabilità né il pagamento.';
 return '';
}
