'use strict';
/* Effetti delle funzioni speciali delle slot: raggi, onde d'urto, scintille, fontane di monete e suoni */
const SlotFx=(()=>{
 const K={respin:{sparks:18,bolts:1},bonus:{sparks:28,rays:1,rings:2},intro:{rays:1,stars:26,rings:1},fwin:{sparks:12,coins:8},win:{sparks:10},big:{rays:1,rings:1,sparks:20,coins:34},mega:{rays:1,rings:2,sparks:28,coins:54},epic:{rays:1,rings:3,sparks:36,coins:78}};
 const rnd=(i,m)=>((i*9301+49297)%233280)/233280*m;
 function overlay(kind,age=0){const k=K[kind];if(!k)return '';let h='<i class="sfx-flash"></i>';
  if(k.rays)h+='<i class="sfx-rays"></i>';
  for(let i=0;i<(k.rings||0)+(kind==='respin'?1:0);i++)h+='<i class="sfx-ring" style="--d:'+i*220+'ms"></i>';
  if(k.bolts)h+='<svg class="sfx-bolts" viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M20 0 60 70 38 78 96 200M110 0 90 60 122 66 84 140 112 146 96 200M200 0 232 80 210 88 262 200" pathLength="100"/></svg>';
  if(k.sparks)h+='<span class="sfx-sparks">'+Array.from({length:k.sparks},(_,i)=>'<b style="--a:'+Math.round(i*360/k.sparks+rnd(i,20))+'deg;--r:'+Math.round(90+rnd(i+3,150))+'px;--d:'+Math.round(rnd(i+7,260))+'ms;--z:'+(0.6+rnd(i+11,1)).toFixed(2)+'"></b>').join('')+'</span>';
  if(k.coins)h+='<span class="sfx-coins">'+Array.from({length:k.coins},(_,i)=>'<u style="--x:'+Math.round(rnd(i+1,520)-260)+'px;--h:'+Math.round(-(170+rnd(i+5,260)))+'px;--d:'+Math.round(rnd(i+9,kind==='fwin'?250:2200))+'ms;--z:'+(0.65+rnd(i+13,.8)).toFixed(2)+';--t:'+Math.round(1100+rnd(i+2,700))+'ms"></u>').join('')+'</span>';
  if(k.stars)h+='<span class="sfx-stars">'+Array.from({length:k.stars},(_,i)=>'<s style="--x:'+Math.round(rnd(i+4,100))+'%;--d:'+Math.round(rnd(i+8,1600))+'ms;--z:'+(0.5+rnd(i+12,1.2)).toFixed(2)+'"></s>').join('')+'</span>';
  return '<div class="sfx sfx-'+kind+'" aria-hidden="true" style="--fx-age:'+(-Math.max(0,Math.round(age)))+'ms">'+h+'</div>';
 }
 const night=()=>'<div class="sfx-night" aria-hidden="true">'+Array.from({length:22},(_,i)=>'<s style="--x:'+Math.round(rnd(i+2,100))+'%;--y:'+Math.round(rnd(i+6,100))+'%;--d:'+Math.round(rnd(i+10,3000))+'ms;--z:'+(0.4+rnd(i+14,1)).toFixed(2)+'"></s>').join('')+'</div>';
 const tier=(ret,stake)=>ret>=stake*100?'epic':ret>=stake*40?'mega':ret>=stake*15?'big':'';
 const tierName={big:'Big Win',mega:'Mega Win',epic:'Epic Win'};
 /* Suoni */
 let ctx=null;
 function ac(){try{if(typeof RoomSound!=='undefined'&&!RoomSound.enabled())return null;ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(_){return null}}
 function tone(c,f,t,d,type='sine',g=.2,f2){const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(v).connect(c._out);o.start(t);o.stop(t+d+.05)}
 function sound(kind){const c=ac();if(!c)return;if(!c._out){c._out=c.createGain();c._out.connect(c.destination)}
  const lv=typeof RoomSound!=='undefined'&&RoomSound.effectLevel?RoomSound.effectLevel():.6;c._out.gain.value=Math.max(0,Math.min(1,lv))*.55;const t=c.currentTime+.02;
  const bell=(f,at,d=.9,g=.18)=>{tone(c,f,at,d,'sine',g);tone(c,f*2.01,at,d*.6,'sine',g*.4);tone(c,f*3.02,at,d*.35,'triangle',g*.18)};
  if(kind==='respin'){tone(c,160,t,.55,'sawtooth',.09,1100);tone(c,90,t+.5,.35,'square',.14,50);bell(1320,t+.52,.5,.12);bell(1760,t+.62,.5,.1)}
  else if(kind==='bonus'){[660,880,1320].forEach((f,i)=>bell(f,t+i*.16));tone(c,82,t+.5,1.6,'sine',.3);bell(1760,t+.55,1.4,.14);bell(2640,t+.7,1.2,.08)}
  else if(kind==='intro'){[523,659,784,1047,1319,1568].forEach((f,i)=>bell(f,t+i*.09,.5,.14));[523,659,784,1047].forEach(f=>tone(c,f,t+.62,1.3,'triangle',.1))}
  else if(kind==='fwin'){bell(1568,t,.35,.14);bell(2093,t+.08,.45,.14)}
  else if(['big','mega','epic'].includes(kind)){const n={big:1,mega:2,epic:3}[kind];
   for(let r=0;r<n;r++)[392,523,659,784].forEach((f,i)=>{tone(c,f*(1+r*.26),t+r*.55+i*.1,.5,'sawtooth',.07);bell(f*2*(1+r*.26),t+r*.55+i*.1,.5,.1)});
   tone(c,65,t,1.2+n*.5,'sine',.3);
   for(let i=0;i<14+n*12;i++)bell(2200+rnd(i+1,2400),t+.3+rnd(i+5,1.4+n*.9),.18,.05)}
 }
 return {overlay,night,tier,tierName,sound};
})();
