'use strict';
const RoomSound=(()=>{
 const key='radura.suono.v1';
 let prefs={enabled:true,room:43,fx:65,v:2};
 try{const st=JSON.parse(localStorage.getItem(key))||{};if(st.v!==2)delete st.enabled;Object.assign(prefs,st,{v:2})}catch{}
 let darkRoom=false;let ctx,bus,background,effects,roomSource,roomFile,hiss,epoch=0,stopId=0;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
 const allowed=()=>prefs.enabled&&!document.hidden&&!document.querySelector('#dialog')?.open&&!!document.querySelector('.playpanel');
 const active=()=>ctx?.state==='running'&&allowed();
 const volume=k=>Math.min(1,Math.max(0,Number(prefs[k])/100));
 const later=new Set(),notes=new Set();
 function gainTo(node,value,speed=.10){if(node&&ctx){node.gain.cancelScheduledValues(ctx.currentTime);node.gain.setTargetAtTime(value,ctx.currentTime,speed)}}
 function soundGraph(){
  if(ctx)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('unsupported');
  ctx=new C();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
  background=ctx.createGain();background.connect(bus);effects=ctx.createGain();effects.connect(bus);
  hiss=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=hiss.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 }
 function getRoom(){
  if(!roomFile)roomFile=fetch('media/sala.mp3').then(r=>{if(!r.ok)throw Error('room');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{roomFile=null;throw Error('room')});
  return roomFile;
 }
 async function startRoom(){
  if(!active()||roomSource||!volume('room'))return;
  try{
   const buf=await getRoom();if(!active()||roomSource||!volume('room'))return;
   roomSource=ctx.createBufferSource();roomSource.buffer=buf;roomSource.loop=true;roomSource.connect(background);roomSource.start(0,(ctx.currentTime*0.94)%buf.duration);
  }catch{const el=document.querySelector('[data-room-status]');if(el)el.textContent='Brusio non disponibile. Gli effetti del tavolo restano attivi.'}
 }
 function stopVoices(){
  if(roomSource){try{roomSource.stop();roomSource.disconnect()}catch{}roomSource=null}
 }
 function cancelFx(){epoch++;later.forEach(clearTimeout);later.clear();for(const n of notes){try{n.stop(ctx.currentTime+.06)}catch{}}}
 function sync(){
  if(!ctx)return;
  clearTimeout(stopId);
  gainTo(background,volume('room')*.72*(darkRoom?.12:1),darkRoom?.5:.1);gainTo(effects,volume('fx')*.68);
  if(active()){gainTo(bus,.8);void startRoom()}
  else{gainTo(bus,0,.043);stopAuroraMusic();cancelFx();stopId=setTimeout(()=>{if(!active())stopVoices()},260)}
 }
 async function unlock(){
  if(!prefs.enabled||!document.querySelector('.playpanel'))return;
  try{soundGraph();if(ctx.state!=='running')await ctx.resume();sync()}catch{prefs.enabled=false;save();update();notify('Audio non disponibile in questo browser.')}
 }
 function trigger(ms,fn){
  const current=epoch;const id=setTimeout(()=>{later.delete(id);if(current===epoch&&active())fn()},ms);later.add(id);
 }
 function voice({frequency=800,duration=.07,power=.18,kind='noise',filter='bandpass',q=.8,pan=0,drop=1}){
  if(!active()||!volume('fx'))return;
  const time=ctx.currentTime,src=kind==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();let output=f;
  if(kind==='noise'){src.buffer=hiss;src.loop=true}else{src.type=kind;src.frequency.setValueAtTime(frequency,time);src.frequency.exponentialRampToValueAtTime(Math.max(28,frequency*drop),time+duration)}
  f.type=filter;f.frequency.setValueAtTime(kind==='noise'?frequency:Math.min(16000,frequency*4),time);f.Q.value=q;
  g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(power,time+.004);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  src.connect(g);g.connect(f);
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;f.connect(p);output=p}
  output.connect(effects);notes.add(src);src.onended=()=>{notes.delete(src);src.disconnect();g.disconnect();f.disconnect();output.disconnect()};
  if(kind==='noise')src.start(time,Math.random());else src.start(time);src.stop(time+duration+.01);
 }
 function chip(){voice({frequency:2700,power:.41,duration:.032,pan:-.22});voice({frequency:1780,power:.12,duration:.052,kind:'triangle',drop:.70,pan:-.15})}
 function click(pan=.1){voice({frequency:790,duration:.075,power:.40,pan,q:1.9});voice({frequency:190,duration:.064,power:.12,kind:'sine',drop:.58,pan})}
 function paper(side){voice({frequency:2100,q:.55,power:.44,duration:.15,pan:side});trigger(95,()=>voice({frequency:420,duration:.036,power:.29,pan:side}))}
 function round(k,ms,stops){
  if(!active())return;cancelFx();if(ms<100){click();return}
  if(k==='roulette'){
   voice({frequency:710,q:.34,power:.44,duration:ms/1000*.78,pan:-.15});
   for(let i=0;i<34;i++){const t=i/34;trigger((.06+t*t*.85)*ms,()=>voice({frequency:1500-780*t,duration:.025+.025*t,power:.13+.12*t,pan:.58*Math.sin(t*23)}))}
   for(const t of [.86,.91,.95,.975])trigger(t*ms,()=>click(-.12));
  }else if(k==='slot'){
   voice({frequency:78,duration:ms/1000*.96,power:.12,kind:'triangle',drop:1.22});voice({frequency:960,q:.5,power:.37,duration:ms/1000*.97});
   for(let i=0;i<24;i++)trigger(38+i*ms/26,()=>voice({frequency:1300,power:.11,duration:.02,pan:Math.sin(i)*.45}));
   if(stops?.length===5)stops.forEach((at,i)=>trigger(Math.max(0,at-70),()=>click((i-2)*.28)));
   else for(const [t,p] of [[.70,-.58],[.84,0],[.98,.58]])trigger(t*ms,()=>click(p));
  }else{paper(-.3);trigger(130,()=>paper(.4))}
 }
 function controls(){
  return '<section class="room-controls" aria-label="Audio del tavolo"><button class="room-toggle" data-act="roomsound" aria-pressed="'+prefs.enabled+'"><span aria-hidden="true">♫</span> <b data-audio-label>'+ (prefs.enabled?'Audio attivo':'Attiva audio')+'</b></button><details class="mix"><summary>Volume sala e tavolo</summary><div class="mix-sliders">'+[['room','Vociare di sala'],['fx','Effetti del tavolo']].map(([k,l])=>'<label>'+l+'<input type="range" min="0" max="100" step="1" value="'+prefs[k]+'" data-volume="'+k+'"><output>'+prefs[k]+'%</output></label>').join('')+'<small data-room-status>Il suono sfuma durante il resoconto.</small></div></details></section>'
 }
 function update(){const button=document.querySelector('.room-toggle');if(button){button.setAttribute('aria-pressed',String(prefs.enabled));button.querySelector('b').textContent=prefs.enabled?'Audio attivo':'Attiva audio'}document.querySelectorAll('.th-sound').forEach(b=>{b.setAttribute('aria-pressed',String(prefs.enabled));b.classList.toggle('is-off',!prefs.enabled);b.title=prefs.enabled?'Audio acceso: tocca per spegnere':'Audio spento: tocca per accendere'})}
 for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{if(prefs.enabled&&(!ctx||ctx.state!=='running'))void unlock()},true);
 function toggle(){prefs.enabled=!prefs.enabled;save();update();if(prefs.enabled)void unlock();else sync()}
 function reset(){prefs={enabled:true,room:43,fx:65,v:2};try{localStorage.removeItem(key)}catch{}sync();update()}
 document.addEventListener('input',e=>{const k=e.target.dataset.volume;if(k==='room'||k==='fx'){prefs[k]=+e.target.value;e.target.nextElementSibling.textContent=prefs[k]+'%';save();sync()}});
 document.addEventListener('click',()=>{if(prefs.enabled&&ctx?.state!=='running'&&allowed())void unlock()});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',()=>{if(bus)bus.gain.value=0;cancelFx();stopVoices()});
 function payout(table,large=false){
  if(!active())return;
  if(table!=='aurora'){[523,659,784].forEach((frequency,i)=>trigger(i*75,()=>voice({frequency,kind:'sine',duration:.26,power:.13})));return}
  const phrase=large?[392,493.88,587.33,783.99,987.77,1174.66,1567.98]:[523.25,659.25,783.99,1046.5,1318.5];
  phrase.forEach((frequency,i)=>trigger(i*82,()=>{
   voice({frequency,kind:'sine',duration:.29,power:.16,pan:(i%3-1)*.24});
   voice({frequency:frequency*2,kind:'triangle',duration:.14,power:.033});
  }));
 }
 const scoreVoices=new Set();
 let verse=0;
 function stopAuroraMusic(){
  for(const src of scoreVoices){try{src.stop()}catch{}}
  scoreVoices.clear();
 }
 function auroraMusic(){
  if(!active()||!volume('room')||!document.querySelector('.ar-room'))return;
  const now=ctx.currentTime+.015,notes=verse++%2?[293.66,311.13,440,392,311.13,293.66]:[196,293.66,311.13,392,466.16,392];
  function pluck(hz,delay,length,amplitude,type){
   const oscillator=ctx.createOscillator(),envelope=ctx.createGain(),filter=ctx.createBiquadFilter(),at=now+delay;
   oscillator.type=type;oscillator.frequency.value=hz;filter.type='lowpass';filter.frequency.value=type==='triangle'?1550:2700;
   envelope.gain.setValueAtTime(.0001,at);envelope.gain.exponentialRampToValueAtTime(amplitude,at+.018);
   envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
   oscillator.connect(filter);filter.connect(envelope);envelope.connect(background);
   scoreVoices.add(oscillator);oscillator.onended=()=>{scoreVoices.delete(oscillator);oscillator.disconnect();filter.disconnect();envelope.disconnect()};
   oscillator.start(at);oscillator.stop(at+length+.02);
  }
  notes.forEach((hz,i)=>{pluck(hz,i*.70,.54,.068,'triangle');if(i%3===2)pluck(hz*2,i*.70+.12,.92,.025,'sine')});
  pluck(98,0,2,.055,'sine');pluck(146.83,2.6,1.8,.046,'sine');
 }
 function applause(){
  if(!active() || !volume('fx'))return;
  // Distinct short noise bursts imitate a small studio audience without loading a recording.
  for(let i=0;i<24;i++){
   const at=20+i*33+Math.random()*22,pan=(i%5-2)*.36,level=.09*Math.sin(Math.PI*(i+1)/26);
   trigger(at,()=>voice({frequency:980+(i%4)*260,duration:.068,power:.025+level,q:.64,pan}));
  }
 }
 return {dark:v=>{darkRoom=!!v;sync()},controls,toggle,round,chip,paper,sync,reset,payout,applause,auroraMusic,stopAuroraMusic,enabled:()=>prefs.enabled,effectLevel:()=>volume('fx')};
})();
