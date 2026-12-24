'use strict';

const LiveStage = (() => {
  const opening = {
    roulette: 'La ruota è pronta. Scegli dove appoggiare le fiche.',
    blackjack: 'Ci sono carte da distribuire. Al tavolo puoi giocare la tua mano o seguire un posto.',
    baccarat: 'Punto e Banco sono pronti per la distribuzione.',
    slot: 'Luna d’oro è pronta per il prossimo giro.',
    video: 'Aurora è in sala. Le luci seguono i rulli fino all’ultimo simbolo.',
    scratch: 'Il biglietto è coperto. La patina nasconde il risultato.',
    lotto: 'Venti numeri stanno per uscire dall’urna.',
    poker: 'Cinque carte per te. Sceglierai quali trattenere.',
    sport: 'Le squadre sono in campo. Le quote cambiano durante la partita.'
  };
  const cameraModes = { auto: 'Regia', wide: 'Dall’alto', detail: 'Pallina' };
  let camera = 'auto';
  let speech = null;
  let activeText = null;
  let faceFrames = null;
  let animation = 0;
  const hapticsAvailable = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const speechAvailable = () => 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const stateKey = game => [game, typeof s !== 'undefined' ? s.labSession?.id : ''].join('/');
  const visible = () => !document.hidden && !document.querySelector('#dialog')?.open;
  const defaultHost = game => opening[game] || 'La regia è pronta. Tocca a te.';

  function portrait() {
    return '<div class="ls-portrait" aria-hidden="true"><img src="media/live-host.webp" decoding="async" alt=""><span class="ls-mic"><i></i><i></i><i></i><i></i><i></i></span></div>';
  }
  function render(game, options = {}) {
    const last = activeText?.key === stateKey(game) ? activeText : {};
    const host = options.host || last.host || defaultHost(game);
    const counter = options.counter || last.counter || '';
    const voice = typeof s !== 'undefined' && s.liveVoice === true;
    const haptics = typeof s !== 'undefined' && s.liveHaptics === true;
    return '<section class="live-stage" data-live-game="'+esc(game)+'" aria-label="Presentatore e Controvoce"><div class="ls-onair">'+portrait()+'<div class="ls-channel"><div class="ls-signature"><span>OUTPLAY <b>STUDIO</b></span><em>Diretta simulata</em></div><span class="ls-persona">Niccolò <small>Presentatore</small></span><p class="ls-bubble" data-host-line>'+esc(host)+'</p></div></div>'+
      '<div class="ls-counter" data-counter-band '+((options.xray || options.explain) && counter?'':'hidden')+'><b>Controvoce</b><p data-counter-line>'+esc(counter)+'</p></div>'+
      '<div class="ls-preferences">'+(speechAvailable()?'<button type="button" class="ls-voice" data-live-voice aria-pressed="'+voice+'">Voce sintetica <strong>'+(voice?'attiva':'spenta')+'</strong></button>':'')+
      (hapticsAvailable()?'<button type="button" class="ls-voice" data-live-haptics aria-pressed="'+haptics+'">Vibrazione <strong>'+(haptics?'attiva':'spenta')+'</strong></button>':'')+'</div></section>';
  }
  function cameras() {
    return '<div class="ls-cameras" role="group" aria-label="Inquadratura roulette">'+Object.entries(cameraModes).map(([k,label])=>'<button type="button" data-live-camera="'+k+'" aria-pressed="'+(camera===k)+'">'+label+'</button>').join('')+'</div>';
  }
  function stopSpeech() {
    if (speech && speechAvailable()) window.speechSynthesis.cancel();
    speech = null;
  }
  function speak(text, queue=false) {
    if (!text || typeof s === 'undefined' || !s.liveVoice || !speechAvailable() || !RoomSound.enabled() || !visible()) return;
    if(!queue)stopSpeech();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = 'it-IT';
    line.rate = 1.02;
    line.volume = RoomSound.effectLevel();
    const voice = window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('it'));
    if (voice) line.voice = voice;
    speech = line;
    line.onend = line.onerror = () => { if (speech === line) speech = null; };
    window.speechSynthesis.speak(line);
  }
  function animateHost(stage, words) {
    cancelAnimationFrame(animation);
    stage.querySelector('.ls-moving-face')?.remove();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frame = stage.querySelector('.ls-portrait');
    const photo = frame?.querySelector('img');
    if (!photo?.complete || !photo.naturalWidth) return;
    const width=384,height=480;
    const screen=document.createElement('canvas');screen.width=width;screen.height=height;
    const ctx=screen.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    ctx.drawImage(photo,0,0,width,height);
    // Keep fine texture intact by warping only the original host's mouth and eyelids.
    if (!faceFrames) {
      const x0=126,y0=78,w=100,h=100,src=ctx.getImageData(x0,y0,w,h).data;
      const bump=(x,y,a,b)=>Math.exp(-x*x/(a*a)-y*y/(b*b));
      faceFrames=Array.from({length:18},(_,i)=>{
        const mouth=(1-Math.cos(i/18*Math.PI*6))/2,blink=bump(i-13,0,.9,1);
        const image=ctx.createImageData(w,h);
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const u=(x+x0)/width,v=(y+y0)/height;
          const mouthLine=.31-(u-.49)*.24;
          const lowerLip=bump(u-.49,v-mouthLine-.008,.040,.012);
          const upperLip=bump(u-.49,v-mouthLine+.005,.037,.006);
          const eyelid=bump(u-.402,v-.221,.024,.009)+bump(u-.523,v-.201,.025,.009);
          const sample=Math.min(h-1,Math.max(0,y-mouth*(lowerLip*2.5-upperLip*.8)-blink*1.8*eyelid));
          const first=Math.floor(sample),f=sample-first;
          const a=(first*w+x)*4,b=(Math.min(h-1,first+1)*w+x)*4,d=(y*w+x)*4;
          for(let k=0;k<3;k++)image.data[d+k]=src[a+k]*(1-f)+src[b+k]*f;
          image.data[d+3]=255;
        }
        return image;
      });
    }
    screen.className='ls-moving-face';screen.setAttribute('aria-hidden','true');frame.insertBefore(screen,frame.firstElementChild.nextSibling);
    const start=performance.now(),duration=Math.min(4700,Math.max(1100,words.length*46));let previous=-1;
    function next(now) {
      if(!screen.isConnected||document.hidden||now-start>=duration){screen.remove();return;}
      const pose=Math.floor((now-start)/66)%faceFrames.length;
      if(previous!==pose){ctx.putImageData(faceFrames[pose],126,78);previous=pose;}
      animation=requestAnimationFrame(next);
    }
    animation=requestAnimationFrame(next);
  }
  function cue(game, options = {}) {
    const stage = document.querySelector('.live-stage');
    if (stage?.dataset.liveGame !== game || !visible()) return;
    const host = options.host || stage.querySelector('[data-host-line]').textContent;
    const counter = options.counter || '';
    activeText = { key: stateKey(game),host,counter };
    stage.querySelector('[data-host-line]').textContent = host;
    stage.querySelector('[data-counter-line]').textContent = counter;
    stage.querySelector('[data-counter-band]').hidden = !((options.xray || options.explain) && counter);
    stage.classList.remove('ls-speaking','ls-celebrate');
    void stage.offsetWidth;
    stage.classList.add('ls-speaking');
    animateHost(stage,host);
    if (options.haptic !== false && typeof s !== 'undefined' && s.liveHaptics && hapticsAvailable() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate(18);
    if (options.celebrate) { stage.classList.add('ls-celebrate'); RoomSound.applause(); }
    speak((options.xray || options.explain) && counter ? host+' '+counter : host);
  }
  document.addEventListener('click',e=>{
    const cameraButton = e.target.closest('[data-live-camera]');
    if (cameraButton && Object.hasOwn(cameraModes,cameraButton.dataset.liveCamera)) {
      camera = cameraButton.dataset.liveCamera;
      cameraButton.parentElement.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.liveCamera === camera)));
      void TableRoom.refresh();
      return;
    }
    const hapticButton = e.target.closest('[data-live-haptics]');
    if (hapticButton && hapticsAvailable()) {
      s.liveHaptics = !s.liveHaptics; save();
      hapticButton.setAttribute('aria-pressed', String(s.liveHaptics));
      hapticButton.querySelector('strong').textContent = s.liveHaptics ? 'attiva' : 'spenta';
      if (s.liveHaptics && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate(18);
    }
    const voiceButton = e.target.closest('[data-live-voice]');
    if (voiceButton) {
      s.liveVoice = !s.liveVoice; save();
      voiceButton.setAttribute('aria-pressed',String(s.liveVoice));
      voiceButton.querySelector('strong').textContent = s.liveVoice?'attiva':'spenta';
      if (s.liveVoice) {
        if (!RoomSound.enabled()) RoomSound.toggle();
        speak(voiceButton.closest('.live-stage').querySelector('[data-host-line]').textContent);
      } else stopSpeech();
    }
    if (e.target.closest('[data-act="roomsound"], [data-act="exitgame"], [data-act="impulse"], [data-act="quickexit"]')) stopSpeech();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech()});
  window.addEventListener('hashchange',stopSpeech);
  window.addEventListener('pagehide',stopSpeech);
  return {render,cameras,cue,speak,stopSpeech,camera:()=>camera};
})();
