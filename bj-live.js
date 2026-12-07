'use strict';
// Live blackjack table in the style of the big studio providers: dealer camera
// behind a seven-seat felt, cards dealt from the shoe one at a time, the hole
// card turned only when the players are done. The animation clock lives here
// so a redraw continues an animation instead of replaying or cutting it.
const BjLive=(()=>{
 const SEATS=7,STEP=330,FLIP=520,DEAL=460;
 const guestSeat={alba:1,ivo:4,mira:5},mainSeat=3;
 const chipsFmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:2});
 const ch=c=>chipsFmt.format(c/100);
 const seen=new Map();let busyUntil=0,handKey='';
 const xr=()=>typeof Theatre!=='undefined'&&s.labSession?.studioPhase==='xray';

 function total(cards){let t=0,a=0;for(const c of cards){const n=c%13+1;t+=Math.min(n,10);if(n===1)a++}return {best:a&&t<=11?t+10:t,soft:a&&t<=11,hard:t}}
 function totalLabel(cards,open){
  if(!cards.length)return '';const t=total(cards);
  if(cards.length===2&&t.best===21)return 'BJ';
  return open&&t.soft&&t.best<21?t.hard+'/'+t.best:String(t.best);
 }
 // Each physical card has a key; the first render that shows it schedules its
 // arrival (or its turn) on the table clock.
 function plan(key,up,clock){
  const now=performance.now(),prev=seen.get(key);
  if(!prev){const start=clock.t;clock.t+=STEP;const v={up,kind:'deal',start:now+start,end:now+start+DEAL};seen.set(key,v);busyUntil=Math.max(busyUntil,v.end);return v}
  if(up&&!prev.up){const start=Math.max(clock.t,prev.end-now);clock.t=start+FLIP;const v={up,kind:'flip',start:now+start,end:now+start+FLIP};seen.set(key,v);busyUntil=Math.max(busyUntil,v.end);return v}
  return prev;
 }
 function face(c,up,anim,seat){
  const now=performance.now();
  const live=anim&&now<anim.end?' bj-'+anim.kind:'';
  const style=live?' style="animation-delay:'+Math.round(anim.start-now)+'ms;--seat:'+seat+'"':'';
  if(!up||c==null)return '<span class="bjc bjc-back'+live+'"'+style+' aria-label="Carta coperta"></span>';
  const suit=Tables.suits[Math.floor(c/13)],rank=Tables.faces[c%13];
  return '<span class="bjc'+('♥♦'.includes(suit)?' bjc-red':'')+live+'"'+style+' aria-label="'+Tables.cardName(c)+'"><b>'+rank+'<i>'+suit+'</i></b><em>'+suit+'</em></span>';
 }
 const resultName={natural:'Blackjack',win:'Vince',push:'Pareggio',lose:'Perde'};

 // Who sits where this round, and what is on their felt.
 function table(l,unit){
  const h=l.hand,last=l.rows.filter(r=>r.game==='blackjack'&&r.date===day()).at(-1);
  const motion=inMotion&&!h&&last;
  const phase=h?'decide':motion?'reveal':'bet';
  const follow=h?h.behind||'':phase==='bet'?behindSeat():last?.behind||'';
  const round=h||(phase==='reveal'||(last&&phase==='bet')?last:null);
  const id=round?.id||'';
  if(id!==handKey&&phase!=='bet'){seen.clear();handKey=id;busyUntil=0}
  const seats=Array.from({length:SEATS},(_,i)=>({i,name:'',cards:[],up:false,stake:0,result:'',kind:'empty'}));
  for(const [gid,i] of Object.entries(guestSeat)){Object.assign(seats[i],{name:Tables.seatNames[gid],gid,kind:'guest',stake:[500,1000,2500][i%3]})}
  const own=follow?seats[guestSeat[follow]]:seats[mainSeat];
  own.kind=follow?'behind':'main';if(!follow)own.name='Tu';
  if(follow)seats[mainSeat].kind='me-away';
  let dealer=[],dealerUp=false,mineCards=[],mineUp=true,mineResult='',mineStake=0;
  if(phase==='decide'){
   mineCards=h.player;mineStake=h.stake;dealer=[h.bank[0],h.bank[1]];
   for(const g of h.guests||[]){const st=seats[guestSeat[g.id]];st.cards=g.cards;st.up=false}
  }else if(last&&(phase==='reveal'||phase==='bet')){
   mineCards=last.outcome.player;mineStake=last.stake;dealer=last.outcome.bank;dealerUp=true;
   mineResult=last.outcome.type==='lose'&&total(mineCards).best>21?'bust':last.outcome.type;
   for(const p of last.peers||[]){const st=seats[guestSeat[p.id]];st.cards=p.cards;st.up=true;st.result=p.result==='lose'&&total(p.cards).best>21?'bust':p.result}
  }
  own.cards=mineCards;own.up=mineUp;own.result=mineResult;own.mine=true;const bet=phase==='bet'?unit:mineStake;own.stake=follow?own.stake:bet;own.behindStake=follow?bet:0;
  return {h,last,phase,follow,seats,dealer,dealerUp,stale:phase==='bet'};
 }

 function schedule(t){
  if(t.phase==='bet')return new Map();
  // Order of play: first round to every seat then the dealer, second round
  // likewise (hole card face down); then each seat's extra cards; then the
  // hole card turns and the dealer draws.
  const clock={t:0},anim=new Map();
  const live=t.seats.filter(s=>s.cards.length);
  const order=[...live].sort((a,b)=>b.i-a.i); // dealt right to left from the dealer's left hand
  for(let r=0;r<2;r++){
   for(const st of order)if(st.cards[r]!=null&&!seen.has('s'+st.i+':'+r))anim.set('s'+st.i+':'+r,plan('s'+st.i+':'+r,st.up,clock));
   if(t.dealer[r]!=null&&!seen.has('d:'+r))anim.set('d:'+r,plan('d:'+r,r===0||t.dealerUp,clock));
  }
  for(const st of order){
   for(let r=0;r<2;r++)if(st.cards[r]!=null)anim.set('s'+st.i+':'+r,plan('s'+st.i+':'+r,st.up,clock));
   for(let r=2;r<st.cards.length;r++)anim.set('s'+st.i+':'+r,plan('s'+st.i+':'+r,st.up,clock));
  }
  anim.set('d:1',plan('d:1',t.dealerUp,clock));
  for(let r=2;r<t.dealer.length;r++)anim.set('d:'+r,plan('d:'+r,true,clock));
  return anim;
 }

 function seatHTML(st,t,anim){
  const cards=st.cards.map((c,r)=>face(c,st.up,anim.get('s'+st.i+':'+r),st.i)).join('');
  const open=t.phase==='decide';
  const score=st.cards.length&&st.up?'<span class="bj-score '+(st.result?'bj-'+st.result:'')+'">'+totalLabel(st.cards,open)+'</span>':'';
  const badge=st.result&&!t.stale?'<span class="bj-badge bj-'+st.result+'">'+(st.result==='bust'?'Sballato':resultName[st.result])+'</span>':'';
  const stack=(st.stake||st.behindStake)?'<span class="bj-stack">'+(st.stake?'<i class="bj-chip">'+ch(st.stake)+'</i>':'')+(st.behindStake?'<i class="bj-chip bj-chip-behind" title="La tua puntata dietro">'+ch(st.behindStake)+'</i>':'')+'</span>':'';
  const label=st.kind==='empty'?'Posto libero':st.kind==='me-away'?'Il tuo posto':st.kind==='behind'?st.name+' <small>+ tu dietro</small>':st.name;
  const act=(t.phase==='bet'&&!inMotion)?(st.kind==='guest'?' data-act="bjseat:'+st.gid+'"':st.kind==='behind'?' data-act="bjseat:main"':st.kind==='me-away'?' data-act="bjseat:main"':''):'';
  const tag=act?'button type="button"':'div';
  return '<'+tag+' class="bj-seat bj-'+st.kind+(st.mine?' bj-mine':'')+'" style="--i:'+st.i+'"'+act+(act&&st.kind==='guest'?' aria-label="Punta dietro '+esc(st.name)+'"':'')+'>'+
   '<span class="bj-cards'+(t.stale?' bj-stale':'')+'">'+cards+score+badge+'</span>'+
   '<span class="bj-spot">'+stack+'</span><span class="bj-name">'+label+'</span></'+(act?'button':'div')+'>';
 }

 function render(l){
  const unit=Tables.parseMoney(amountText.blackjack??String(stakes.blackjack/100))||0;
  const t=table(l,unit),anim=schedule(t),avail=balance(l),x=xr(),h=t.h;
  const dealerCards=t.dealer.map((c,r)=>face(c,r===0||t.dealerUp,anim.get('d:'+r),'d')).join('');
  const dealerScore=t.dealer.length?'<span class="bj-score">'+(t.dealerUp?totalLabel(t.dealer,false):totalLabel([t.dealer[0]],false))+'</span>':'';
  const players=4+((Date.now()/60000|0)%3);
  const caption=t.phase==='decide'?'Carta o stai?':t.phase==='reveal'?'Il banco scopre la carta.':t.last&&t.stale?'Il banco aveva '+total(t.last.outcome.bank).best+'. Piazzate le puntate.':'Piazzate le puntate, prego.';
  let tray;
  if(t.phase==='decide'){
   const tag='bj:'+h.id+','+h.version+',';
   const canDouble=h.player.length===2&&balance(l,h.date)>=h.stake;
   const hint=x?'<p class="bj-hint">Strategia di base: <b>'+({hit:'Carta',stand:'Stai',double:'Raddoppia'})[BjStrategy.action(h.player,h.bank[0],canDouble)]+'</b>. Anche giocando così il banco conserva il suo margine.</p>':'';
   tray=hint+'<div class="bj-decide">'+
    (canDouble?'<button type="button" class="bj-act bj-act-double" data-act="'+tag+'double"><span>2×</span>Raddoppia</button>':'')+
    '<button type="button" class="bj-act bj-act-hit" data-act="'+tag+'hit"><span>+</span>Carta</button>'+
    '<button type="button" class="bj-act bj-act-stand" data-act="'+tag+'stand"><span>−</span>Stai</button></div>';
  }else{
   tray='<div class="bj-betbar"><div class="pr-tray bj-chips" role="group" aria-label="Valore della puntata">'+[1,2,5,10,25].map((n,i)=>'<button type="button" class="pr-chip pr-ink-'+i+'" data-act="denom:'+n+'" aria-pressed="'+(unit===n*100)+'" aria-label="Punta '+n+' fiche"'+(inMotion?' disabled':'')+'><b>'+n+'</b></button>').join('')+'</div>'+
    '<button type="button" class="bj-deal" data-act="wager"'+(inMotion||!unit||unit>avail?' disabled':'')+'><b>'+(t.follow?'Punta dietro '+esc(Tables.seatNames[t.follow]):'Distribuisci')+'</b><small>'+ch(unit)+' fiche</small></button></div>';
  }
  return '<section class="playpanel bj-room'+(x?' bj-blueprint':'')+'" data-bj-room data-phase="'+t.phase+'" aria-label="OUTPLAY Blackjack">'+
   '<div class="bj-stage" aria-hidden="true"><img src="media/bj-studio.webp" alt=""></div><div class="bj-shade" aria-hidden="true"></div>'+
   '<div class="ev-head bj-head"><div class="ev-title"><span class="ev-live"><i></i>LIVE</span><h2>OUTPLAY <em>Blackjack</em></h2><small>Puntate 1 – 500 · Tavolo 3</small></div><div class="ev-pills"><span class="ev-pill">'+players+'/7 posti</span></div></div>'+
   '<p class="ev-caption bj-caption" role="status">'+esc(caption)+'</p>'+
   '<div class="bj-felt"><svg class="bj-print" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><defs><path id="bj-arc1" d="M150,40 Q500,250 850,40"/><path id="bj-arc2" d="M210,40 Q500,205 790,40"/></defs><text><textPath href="#bj-arc1" startOffset="50%" text-anchor="middle">IL BLACKJACK PAGA 3 A 2</textPath></text><text class="bj-print-small"><textPath href="#bj-arc2" startOffset="50%" text-anchor="middle">IL BANCO STA SU TUTTI I 17 E CHIEDE CARTA FINO A 16</textPath></text></svg>'+
    '<div class="bj-dealer"><span class="bj-cards">'+dealerCards+dealerScore+'</span></div>'+
    '<span class="bj-shoe" aria-hidden="true"></span><span class="bj-discard" aria-hidden="true"></span>'+
    '<div class="bj-seats">'+t.seats.map(st=>seatHTML(st,t,anim)).join('')+'</div></div>'+
   '<div class="ev-dock bj-dock"><div class="ev-wallet"><span>Saldo<b>'+ch(avail)+'</b></span><span>Puntata<b>'+ch(h?h.stake:t.phase==='reveal'?t.last.stake:0)+'</b></span></div>'+tray+'</div>'+
  '</section>';
 }
 function attach(){
  const room=document.querySelector('[data-bj-room]');if(!room)return;
  const wait=busyUntil-performance.now();
  if(wait>0&&room.dataset.phase==='decide'){room.dataset.busy='1';setTimeout(()=>{const r=document.querySelector('[data-bj-room]');if(r)delete r.dataset.busy},wait)}
 }
 // How long the table needs to finish dealing what the last render scheduled.
 const busy=()=>Math.max(0,busyUntil-performance.now());
 return {render,attach,busy};
})();
