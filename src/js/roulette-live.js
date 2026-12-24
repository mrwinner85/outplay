'use strict';
// Roulette Privé, live-studio layout: dealer video stage, perspective felt with
// split/corner/street hit zones, always-visible racetrack, hot/cold and wheel map.
const EvoRoulette=(()=>{
 const val=n=>(n/100).toLocaleString('it-IT',{maximumFractionDigits:2});
 const compact=n=>(n/100).toLocaleString('it-IT',{notation:n>=100000?'compact':'standard',maximumFractionDigits:2});
 const key=ns=>ns.slice().sort((a,b)=>a-b).join('-');
 const groupName={2:'Cavallo',3:'Terzina',4:'Carré',6:'Sestina'};
 const pos=n=>({c:Math.floor((n-1)/3),r:2-((n-1)%3)});
 const tier=n=>n>=100000?5:n>=25000?4:n>=10000?3:n>=5000?2:n>=200?1:0;
 const chip=n=>'<i class="ev-chip ev-t'+tier(n)+'" aria-hidden="true"><b>'+compact(n)+'</b></i>';
 function pocket(n,cls=''){return '<b class="ev-pk '+Physics.color(n)+(cls?' '+cls:'')+'">'+n+'</b>'}

 function cell(code,label,cls,ctx,extra=''){
  const spec=Tables.simple(String(code)),ns=spec.parts[0][0],entry=ctx.lookup.get(ns.join('-'));
  const won=ctx.win!=null&&ns.includes(ctx.win);
  return '<button type="button" class="ev-cell '+cls+(entry?' on':'')+(won?' ev-won':'')+'" data-act="tile:'+code+'" data-ns="'+ns.join(' ')+'" aria-label="'+esc(spec.name)+(entry?', '+val(entry.amount)+' fiche':'')+'"'+(ctx.open?'':' disabled')+extra+'>'+label+(entry?chip(entry.amount):'')+'</button>';
 }
 function number(n,ctx){
  const {c,r}=pos(n),bolt=ctx.bolts?.find(b=>b.n===n);
  const style=' style="grid-column:'+(c+1)+';grid-row:'+(r+1)+'"';
  return cell(n,'<span>'+n+'</span>'+(bolt?'<small class="ev-bolt">'+(bolt.extra+30)+'×</small>':'')+(ctx.win===n?'<em class="ev-dolly" aria-hidden="true"></em>':''),Physics.color(n)+' ev-n'+(bolt?' ev-struck':''),ctx,' data-n="'+n+'"'+style);
 }
 function hits(open){
  const list=[];
  for(let c=0;c<12;c++)for(let r=0;r<3;r++){
   const n=3*c+3-r;
   if(c<11)list.push([(c+1)/12,(r+.5)/3,[n,n+3],'v']);
   if(r<2)list.push([(c+.5)/12,(r+1)/3,[n,n-1],'h']);
   if(c<11&&r<2)list.push([(c+1)/12,(r+1)/3,[n-1,n,n+2,n+3],'x']);
  }
  for(let c=0;c<12;c++)list.push([(c+.5)/12,1,[3*c+1,3*c+2,3*c+3],'s']);
  for(let c=0;c<11;c++)list.push([(c+1)/12,1,[3*c+1,3*c+2,3*c+3,3*c+4,3*c+5,3*c+6],'l']);
  for(let r=0;r<3;r++)list.push([0,(r+.5)/3,[0,3-r],'z']);
  list.push([0,1/3,[0,2,3],'s'],[0,2/3,[0,1,2],'s'],[0,1,[0,1,2,3],'x']);
  return list.map(([x,y,ns,k])=>'<button type="button" class="ev-hit ev-hit-'+k+'" style="left:'+(x*100).toFixed(3)+'%;top:'+(y*100).toFixed(3)+'%" data-act="tile:grp-'+key(ns)+'" data-ns="'+ns.join(' ')+'" aria-label="'+esc(groupName[ns.length]+' '+key(ns).replaceAll('-','/'))+'"'+(open?'':' disabled')+'></button>').join('');
 }
 function seams(groups){
  return groups.filter(g=>g.numbers.length>1&&g.numbers.length<=6).map(g=>{
   const ns=g.numbers,nz=ns.filter(Boolean),cs=nz.map(n=>pos(n).c+.5),rs=nz.map(n=>pos(n).r+.5);
   const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
   const x=ns.includes(0)?0:avg(cs)/12;
   const line=!ns.includes(0)&&((ns.length===3&&new Set(cs).size===1)||ns.length===6);
   const y=line||(ns.length===4&&ns.includes(0))?1:avg(rs)/3;
   return '<span class="ev-seam" style="left:'+(x*100).toFixed(3)+'%;top:'+(y*100).toFixed(3)+'%" title="'+esc(ns.join('/')+' · '+val(g.amount))+'">'+chip(g.amount)+'</span>';
  }).join('');
 }
 function board({open,win,bolts}){
  const groups=circuitStacks(ticket),ctx={open,win,bolts,lookup:new Map(groups.map(t=>[t.numbers.join('-'),t]))};
  const nums=[];for(let n=1;n<=36;n++)nums.push(number(n,ctx));
  const dia=c=>'<i class="ev-dia '+c+'"></i><span class="pr-a11y">'+(c==='red'?'Rosso':'Nero')+'</span>';
  return '<div class="ev-felt">'+
   '<div class="ev-zero">'+cell(0,'<span>0</span>'+(ctx.win===0?'<em class="ev-dolly" aria-hidden="true"></em>':''),'green ev-n',ctx,' data-n="0"')+'</div>'+
   '<div class="ev-nums">'+nums.join('')+seams(groups)+hits(open)+'</div>'+
   '<div class="ev-cols">'+[3,2,1].map(c=>cell('col'+c,'2:1','ev-col',ctx)).join('')+'</div>'+
   '<div class="ev-out ev-top">'+cell('low','<b>MANQUE</b><small>1–18</small>','',ctx)+cell('odd','<b>IMPAIR</b><small>DISPARI</small>','',ctx)+cell('red',dia('red'),'',ctx)+'</div>'+
   '<div class="ev-out ev-bot">'+cell('high','<b>PASSE</b><small>19–36</small>','',ctx)+cell('even','<b>PAIR</b><small>PARI</small>','',ctx)+cell('black',dia('black'),'',ctx)+'</div>'+
   '<div class="ev-out ev-doz">'+cell('d1','<b>P12</b><small>1–12</small>','',ctx)+cell('d2','<b>M12</b><small>13–24</small>','',ctx)+cell('d3','<b>D12</b><small>25–36</small>','',ctx)+'</div>'+
  '</div>';
 }
 function track(open){
  return '<section class="ev-panel ev-track" aria-label="Circuito dei numeri e annunci">'+
   '<div class="ev-ph"><span>Circuito</span><div class="ev-radius" role="group" aria-label="Vicini per lato"><button type="button" data-act="ev-radius:-1" aria-label="Meno vicini"'+(radius<=1?' disabled':'')+'>−</button><b>'+radius+'</b><button type="button" data-act="ev-radius:1" aria-label="Più vicini"'+(radius>=9?' disabled':'')+'>+</button></div></div>'+
   '<div class="ev-track-body'+(open?'':' off')+'">'+trackSVG()+'</div></section>';
 }
 function wheelMap(freq,last){
  const max=Math.max(1,...freq),step=360/37;
  const pt=(a,r)=>{const t=(a-90)*Math.PI/180;return (r*Math.cos(t)).toFixed(2)+','+(r*Math.sin(t)).toFixed(2)};
  const wedges=Physics.order.map((n,i)=>{
   const a=i*step-step/2,b=a+step,f=freq[n]/max;
   const fill={red:'#b3242b',black:'#1b1d1f',green:'#138a52'}[Physics.color(n)];
   const bar=f>0?'<polygon class="ev-wm-bar" style="opacity:'+(.25+.75*f).toFixed(2)+'" points="'+[pt(a+1,36),pt(b-1,36),pt(b-1,36-26*f),pt(a+1,36-26*f)].join(' ')+'"/>':'';
   const [tx,ty]=pt(i*step,45).split(',');
   return '<polygon fill="'+fill+'" class="'+(n===last?'ev-wm-last':'')+'" points="'+[pt(a,39),pt(b,39),pt(b,51),pt(a,51)].join(' ')+'"/>'+bar+'<text x="'+tx+'" y="'+ty+'" transform="rotate('+(i*step).toFixed(1)+' '+tx+' '+ty+')">'+n+'</text>';
  }).join('');
  return '<svg class="ev-wheelmap" viewBox="-53 -53 106 106" role="img" aria-label="Frequenza dei numeri sulla ruota"><circle r="52" class="ev-wm-rim"/>'+wedges+'<circle r="9" class="ev-wm-hub"/></svg>';
 }
 function stats(rows){
  const recent=rows.slice(-100),freq=Array(37).fill(0);for(const r of recent)freq[r.outcome]++;
  const rank=Physics.order.slice().sort((a,b)=>freq[b]-freq[a]||a-b);
  const pct=f=>recent.length?Math.round(100*recent.filter(r=>f(r.outcome)).length/recent.length):0;
  const red=pct(n=>Physics.color(n)==='red'),green=pct(n=>n===0),black=recent.length?100-red-green:0;
  const col=(t,ns,cls)=>'<div class="ev-hc '+cls+'"><span>'+t+'</span>'+ns.map(n=>pocket(n)).join('')+'</div>';
  return '<section class="ev-panel ev-stats" aria-label="Statistiche ultimi '+recent.length+' giri"><div class="ev-ph"><span>Caldi e freddi</span><small>ultimi '+recent.length+'</small></div>'+
   '<div class="ev-stats-body">'+(recent.length?col('Caldi',rank.slice(0,5),'hot')+col('Freddi',rank.slice(-5).reverse(),'cold'):'<p class="ev-empty">Le statistiche si riempiono giro dopo giro.</p>')+wheelMap(freq,rows.at(-1)?.outcome)+'</div>'+
   '<div class="ev-split" aria-label="Rosso '+red+'%, zero '+green+'%, nero '+black+'%"><i class="red" style="flex:'+(red||1)+'">'+(recent.length?red+'%':'')+'</i><i class="green" style="flex:'+(green||.4)+'">'+(green?green+'%':'')+'</i><i class="black" style="flex:'+(black||1)+'">'+(recent.length?black+'%':'')+'</i></div></section>';
 }
 function history(rows){
  return '<div class="ev-history" aria-label="Ultimi numeri usciti">'+(rows.length?rows.slice(-26).reverse().map((r,i)=>pocket(r.outcome,i?'':'ev-latest')).join(''):'<span class="ev-empty">Nessun numero ancora</span>')+'</div>';
 }
 function timer(open){
  return '<div class="ev-timer pr-timing" role="timer" aria-label="Tempo per puntare"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="ev-tk" cx="22" cy="22" r="19"/><circle class="ev-tp" cx="22" cy="22" r="19" pathLength="100"/></svg><b data-pr-seconds></b><strong data-pr-status>'+(open?'FATE IL VOSTRO GIOCO':'NIENTE PIÙ PUNTATE')+'</strong></div>';
 }

 // Persistent studio stage: the videos live outside the re-rendered markup so a
 // redraw (every chip placed) never restarts or blanks the dealer camera.
 const CLIPS={launch:'media/live-launch.mp4',result:'media/live-result.mp4'};
 let stage=null,clip='idle';
 function ensureStage(){
  if(stage)return stage;
  stage=document.createElement('div');stage.className='ev-stage';stage.setAttribute('aria-hidden','true');
  stage.innerHTML='<img class="ev-still" src="media/studio-live.webp" alt="">'+'<img class="ev-dark" src="media/studio-dark.webp" alt="" loading="lazy"><img class="ev-dark2" src="media/studio-dark2.webp" alt="" loading="lazy">'+Object.entries(CLIPS).map(([k,src])=>'<video class="ev-clip" data-clip="'+k+'" muted playsinline preload="auto"'+(k==='idle'?' loop':'')+' poster="media/studio-live.webp"></video>').join('');
  for(const v of stage.querySelectorAll('video')){
   v.addEventListener('loadeddata',()=>{v.dataset.ok='1';if(v.dataset.clip===clip)show(clip)});
   v.addEventListener('error',()=>{v.dataset.ok='0'});
   v.addEventListener('ended',()=>{if(v.dataset.clip===clip&&clip!=='idle')show('idle')});
   v.src=CLIPS[v.dataset.clip];
  }
  return stage;
 }
 function show(k){
  clip=k;if(!stage)return;
  let any=false;
  for(const v of stage.querySelectorAll('video')){
   const on=v.dataset.clip===k&&v.dataset.ok==='1';v.classList.toggle('on',on);any||=on;
   if(on){if(k!=='idle'&&v.dataset.started!==String(cueId)){v.dataset.started=String(cueId);try{v.currentTime=0}catch{}}v.play().catch(()=>{})}
   else if(v.dataset.clip!=='idle')v.pause();
  }
  if(!any&&k!=='idle'){const idle=stage.querySelector('video[data-clip="idle"]');if(idle?.dataset.ok==='1'){idle.classList.add('on');idle.play().catch(()=>{})}}
 }
 let cueId=0,lastPose='';
 function cue(pose){
  if(pose===lastPose)return;lastPose=pose;
  if(pose==='launch'){cueId++;show('launch')}
  else if(pose==='result'){cueId++;show('result')}
  else if(pose==='idle'&&clip!=='idle'&&clip!=='result')show('idle');
 }
 function mount(){
  const slot=document.querySelector('[data-ev-slot]');if(!slot)return;
  ensureStage();if(stage.parentElement!==slot)slot.appendChild(stage);
  show(clip);
 }
 function unmount(){if(stage){for(const v of stage.querySelectorAll('video'))v.pause();stage.remove()}lastPose=''}

 // Hovering an outside bet lights the numbers it covers, as on the live tables.
 if(typeof document!=='undefined'){
  const lit=new Set();
  const clear=()=>{for(const el of lit)el.classList.remove('ev-lit');lit.clear()};
  document.addEventListener('pointerover',e=>{
   const t=e.target.closest?.('.ev [data-ns]');clear();if(!t||t.disabled)return;
   const room=t.closest('.ev');
   for(const n of t.dataset.ns.split(' ')){const el=room.querySelector('.ev-n[data-n="'+n+'"]');if(el){el.classList.add('ev-lit');lit.add(el)}}
  });
 }
 return {board,track,stats,history,timer,pocket,mount,unmount,cue};
})();
