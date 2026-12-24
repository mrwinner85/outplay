'use strict';

const TableRoom=(()=>{
 const art=new Map();
 let frameId=0,sceneToken=0,motion=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const mod=(a,n)=>(a%n+n)%n;
 const ease=x=>1-Math.pow(1-clamp(x),2.1);
 function image(url){return new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=url})}
 function assets(game){
  if(art.has(game))return art.get(game);
  const base='media/'+game;
  const asset={sheets:[],jobs:new Map(),base};
  asset.ready=Promise.all([fetch(base+'.json').then(r=>{if(!r.ok)throw Error('metadata');return r.json()}),image(base+'-room.webp')]).then(([meta,bg])=>Object.assign(asset,{meta,bg}));
  art.set(game,asset);return asset;
 }
 function loadSheet(asset,n){
  if(!asset.jobs.has(n))asset.jobs.set(n,image(asset.base+'-'+n+'.webp').then(im=>{asset.sheets[n]=im}).catch(()=>{asset.jobs.delete(n)}));
  return asset.jobs.get(n)
 }
 const spinDuration=k=>reduced()?60:k==='roulette'?9000:k==='slot'?2550:600;
 function start(row,prior){
  motion={game:row.game,id:row.id,start:performance.now(),duration:spinDuration(row.game),prior:prior?.outcome??null};
  RoomSound.round(row.game,motion.duration);
 }
 function stage(k,last){
  const n=last?.outcome;
  const desc=k==='roulette'?(n==null?'Roulette in attesa':'Esito roulette: '+n+' '+wheelColor(n)):(Array.isArray(n)?n.map(i=>Physics.symbols[i]).join(', '):'Tre rulli in attesa');
  const label=k==='roulette'?'ROULETTE EUROPEA':'LUNA D’ORO';
  return '<div class="room-scene" data-room="'+k+'"><img class="room-poster" src="media/'+(k==='roulette'?'wheel-studio':k+'-room')+'.webp" alt=""><canvas class="room-film" width="'+(k==='roulette'?1254:960)+'" height="'+(k==='roulette'?1254:480)+'" role="img" aria-label="'+esc(desc)+'"></canvas><div class="room-name">'+label+'</div><div class="room-result">'+(inMotion?'Giocata in corso':n==null?'Tavolo pronto':esc(resultLabel(last)))+'</div></div>'+(k==='roulette' && typeof LiveStage!=='undefined'?LiveStage.cameras():'');
 }
 function tile(ctx,a,phase,reel=0){
  const {meta:m}=a;const f=mod(Math.round(phase),m.count),s=a.sheets[Math.floor(f/m.per)];if(!s)return false;
  const j=f%m.per,[x,y,w,h]=m.rects[reel];
  ctx.drawImage(s,((j%m.cols)*m.rects.length+reel)*m.sw,Math.floor(j/m.cols)*m.sh,m.sw,m.sh,x,y,w,h);return true;
 }
 function motionPhase(from,to,count,turns,t){return from+(turns*count+mod(to-from,count))*ease(t)}

 const glyph=['🍒','🍋','🍀','🔔','💎','7'];
 function vectorSlot(ctx,row,run,t){
  const g=ctx.createRadialGradient(480,200,40,480,240,560);g.addColorStop(0,'#1f4a36');g.addColorStop(1,'#07140e');
  ctx.fillStyle=g;ctx.fillRect(0,0,960,480);
  const frame=ctx.createLinearGradient(0,60,0,420);frame.addColorStop(0,'#f6dc97');frame.addColorStop(.5,'#9c7434');frame.addColorStop(1,'#f0cf83');
  ctx.fillStyle=frame;ctx.beginPath();ctx.roundRect(150,62,660,356,28);ctx.fill();
  ctx.fillStyle='#120d08';ctx.beginPath();ctx.roundRect(166,78,628,324,20);ctx.fill();
  const symbols=row?.outcome??[0,5,4],prev=run?.prior??[0,5,4];
  for(let i=0;i<3;i++){
   const x=186+i*202,y=96,w=186,h=288;
   const local=clamp(t/([.71,.85,1][i])),end=symbols[i]*8;
   const ph=(run?motionPhase(prev[i]*8,end,48,2+i,local):end)/8;
   ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.clip();
   const rg=ctx.createLinearGradient(0,y,0,y+h);rg.addColorStop(0,'#bdb3a0');rg.addColorStop(.18,'#fffaf0');rg.addColorStop(.82,'#fffaf0');rg.addColorStop(1,'#bdb3a0');
   ctx.fillStyle=rg;ctx.fillRect(x,y,w,h);
   const base=Math.floor(ph),off=ph-base,cell=h/3;
   ctx.textAlign='center';ctx.textBaseline='middle';
   for(let r=-2;r<=2;r++){
    const idx=mod(base+r,6),cy=y+h/2+(r-off)*cell;
    if(idx===5){ctx.font='900 92px Georgia, serif';ctx.fillStyle='#c01d1d';ctx.strokeStyle='#6b0b0b';ctx.lineWidth=3;ctx.strokeText('7',x+w/2,cy+4);ctx.fillText('7',x+w/2,cy+4)}
    else{ctx.font='78px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.fillStyle='#222';ctx.fillText(glyph[idx],x+w/2,cy+4)}
   }
   if(run&&local<1){ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x,y,w,h)}
   ctx.restore();
  }
  ctx.strokeStyle='#ffd77a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(170,240);ctx.lineTo(790,240);ctx.stroke();
 }
 function paint(ctx,k,a,row,run,t){
  if(a.vector)return vectorSlot(ctx,row,run,t);
  const m=a.meta,o=row?.outcome;
  ctx.drawImage(a.bg,0,0,960,480);
  {
   const symbols=o??[0,5,4],prev=run?.prior??[0,5,4];
   for(let i=0;i<3;i++){const local=clamp(t/([.71,.85,1][i])),end=symbols[i]*8;
    tile(ctx,a,run?motionPhase(prev[i]*8,end,48,2+i,local):end,i)}
  }
 }
 async function refresh(){
  const token=++sceneToken;cancelAnimationFrame(frameId);
  RoomSound.sync();
  const canvas=document.querySelector('.room-film');if(!canvas)return;
  const k=canvas.parentElement.dataset.room,row=todayRows().filter(r=>r.game===k).at(-1);
  try{
   let a;
   if(k==='roulette')a=await WheelStudio.assets();
   else{
    try{
     if(k==='slot')throw 0;
     a=assets(k);await a.ready;
     await Promise.all((row?.outcome??[0,5,4]).map(v=>loadSheet(a,Math.floor(v*8/a.meta.per))));
     for(let j=0;j<Math.ceil(a.meta.count/a.meta.per);j++)void loadSheet(a,j);
    }catch{a={vector:true}}
   }
   if(token!==sceneToken)return;
   if(a.vector){const pz=canvas.parentElement.querySelector('.room-poster');if(pz)pz.hidden=true;canvas.hidden=false}
   const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
   const active=inMotion&&motion?.game===k&&motion.id===row?.id&&!reduced()?motion:null;
   function loop(now){
    if(token!==sceneToken||!canvas.isConnected)return;
    const t=active?clamp((now-active.start)/active.duration):1;
    if(k==='roulette')WheelStudio.paint(ctx,a,row?.outcome,active,t,typeof LiveStage==='undefined'?'wide':LiveStage.camera(),reduced());else paint(ctx,k,a,row,active,t);if(active&&t<1)frameId=requestAnimationFrame(loop);
   }
   loop(performance.now());
  }catch{canvas.hidden=true}
 }
 return {stage,refresh,start,spinDuration};
})();
