'use strict';
// BetPanel: the "bet settings" sheet of online slots. Total bet = coin value x
// coin level x coins per spin, like Pragmatic/NetEnt panels, plus a free amount.
const BetPanel=(()=>{
 const VALUES=[1,2,5,10,20,50,100],LEVELS=10;
 const cfg={
  slot:{coins:10,name:'OUTPLAY Luna d’Oro',get:()=>stakes.slot,set:c=>{stakes.slot=c;amountText.slot=String(c/100)}},
  video:{coins:20,name:'OUTPLAY Aurora',get:()=>AuroraRoom.selected(),set:c=>{s.auroraUnit=c;save()}}
 };
 const eur=c=>(c/100).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
 let st=null;
 function decompose(k,total){
  const c=cfg[k].coins;let best=[VALUES[0],1],bd=Infinity;
  for(const v of VALUES)for(let l=1;l<=LEVELS;l++){const d=Math.abs(v*l*c-total);if(d<bd||(d===bd&&l<best[1])){bd=d;best=[v,l]}}
  return best;
 }
 const presets=k=>[10,20,50,100,200,500,1000,2000].map(p=>p*cfg[k].coins/10);
 function step(label,val,act,i,max){
  return '<div class="bp-row"><span>'+label+'</span><div class="bp-step"><button type="button" data-act="'+act+':-1" aria-label="Diminuisci '+label.toLowerCase()+'"'+(i<=0?' disabled':'')+'>−</button><b>'+val+'</b><button type="button" data-act="'+act+':1" aria-label="Aumenta '+label.toLowerCase()+'"'+(i>=max?' disabled':'')+'>+</button></div></div>';
 }
 function show(){
  const {k,v,l}=st,c=cfg[k].coins,tot=v*l*c,bal=balance(ledger());
  openModal(cfg[k].name+' &nbsp;/&nbsp; PUNTATA','Impostazioni della puntata','<div class="bp">'+
   '<div class="bp-total"><small>Puntata totale per giro</small><strong>'+eur(tot)+'</strong><span>'+eur(v)+' × livello '+l+' × '+c+' monete</span>'+(tot>bal?'<em>Supera il credito disponibile ('+eur(bal)+')</em>':'')+'</div>'+
   step('Valore moneta',eur(v),'bp-val',VALUES.indexOf(v),VALUES.length-1)+
   step('Livello moneta',l,'bp-lvl',l-1,LEVELS-1)+
   '<div class="bp-row"><span>Monete per giro</span><b>'+c+'</b></div>'+
   '<div class="bp-quick" aria-label="Puntate rapide">'+presets(k).map(p=>'<button type="button" data-act="bp-set:'+p+'" aria-pressed="'+(p===tot)+'">'+eur(p)+'</button>').join('')+'<button type="button" data-act="bp-max">Max</button></div>'+
   '<label class="bp-free">Oppure scrivi l’importo <span><input id="bp-free" type="text" inputmode="decimal" maxlength="8" placeholder="'+(tot/100).toLocaleString('it-IT',{minimumFractionDigits:2})+'"> €</span></label>'+
   '<div class="buttons">'+btn('Conferma la puntata','bp-ok')+btn('Annulla','close','ghost')+'</div></div>');
 }
 function open(k){if(!cfg[k])return;const [v,l]=decompose(k,cfg[k].get());st={k,v,l,free:null};show()}
 function action(a,v){
  if(!a.startsWith('bp-'))return false;
  if(a==='bp-open'){if(!inMotion)open(v);return true}
  if(!st)return true;
  if(a==='bp-val'){const i=Math.max(0,Math.min(VALUES.length-1,VALUES.indexOf(st.v)+Number(v)));st.v=VALUES[i];show();return true}
  if(a==='bp-lvl'){st.l=Math.max(1,Math.min(LEVELS,st.l+Number(v)));show();return true}
  if(a==='bp-set'){[st.v,st.l]=decompose(st.k,Number(v));show();return true}
  if(a==='bp-max'){[st.v,st.l]=[VALUES.at(-1),LEVELS];show();return true}
  if(a==='bp-ok'){
   const typed=document.getElementById('bp-free')?.value.trim();
   let total=st.v*st.l*cfg[st.k].coins;
   if(typed){const c=Tables.parseMoney(typed);if(!c||c<1||c>100000){notify('Scrivi un importo tra 0,01 € e 1.000 €.');return true}total=c}
   cfg[st.k].set(total);if(typeof RoomSound!=='undefined')RoomSound.chip?.();closeModal();draw();return true;
  }
  return true;
 }
 return {open,action};
})();
