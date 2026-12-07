'use strict';
const glyphs=[['moon','Luna'],['star','Stella'],['gem','Ametista'],['crown','Corona'],['planet','Pianeta']];
function jewel(n){const [id,name]=glyphs[n];return '<svg viewBox="0 0 100 100" class="jewel" role="img" aria-label="'+name+'"><use href="art/aurora-symbols.svg#'+id+'"/></svg>'}
let potFrame=0;
function animatePot(from,to){
 cancelAnimationFrame(potFrame);const start=performance.now(),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function tick(now){const el=document.querySelector('[data-pot]');if(!el)return;const t=quiet?1:Math.min(1,(now-start)/820);el.textContent=money(Math.round(from+(to-from)*t));if(t<1)potFrame=requestAnimationFrame(tick)}
 potFrame=requestAnimationFrame(tick);
}
function auroraCabinet(last,l){
 const grid=last?.grid||[[0,1,2,3,4],[2,4,0,1,3],[4,2,1,3,0]];
 const runs=last?(last.runs||videoPay(grid,last.unit||100,0).runs):[];
 const reels=grid[0].map((_,col)=>{
  const cells=grid.map((row,i)=>'<div class="reel-cell '+(!inMotion&&runs[i]>=2&&col<runs[i]?'lit':'')+'">'+jewel(row[col])+'</div>');
  const lead=inMotion?Array.from({length:6},(_,i)=>'<div class="reel-cell">'+jewel((i+col*2)%5)+'</div>').join(''):'';
  return '<div class="reel-window"><div class="reel-strip" style="--reel:'+col+'">'+lead+cells.join('')+'</div></div>';
 }).join('');
 const pot=l.pot??seedPot;
 if(inMotion&&last)queueMicrotask(()=>animatePot(last.potBefore??pot,pot));
 const win=last?.returned>0&&!inMotion;
 return '<div class="aurora-cab '+(inMotion?'turning':win?'paying':'')+'"><div class="cab-marquee"><div><small>VIDEO SLOT</small><strong>Aurora</strong></div><div class="jackpot"><small>Jackpot virtuale</small><b data-pot>'+money(pot)+'</b></div></div><div class="reel-bezel"><div class="aurora-reels">'+reels+'</div></div><div class="machine-status" aria-live="polite">'+(inMotion?'Rulli in movimento':win?'Accredito <b>'+money(last.returned)+'</b> · Netto '+signed(last.returned-last.stake):last?'Accredito '+money(0)+' · Netto '+signed(-last.stake):'5 rulli · 3 linee orizzontali')+(l.bonus&&!inMotion?' · Giro gratis disponibile':'')+'</div></div>';
}
function pokerCard(c,i,open,hidden){
 const suit=['♠','♥','♦','♣'][Math.floor(c/13)],rank=Tables.faces[c%13],held=open?.held.includes(i);
 return '<button class="draw-card '+(hidden?'cardback':'')+'" '+(open?'data-act="hold:'+i+'" aria-label="'+rank+' '+suit+', trattieni" aria-pressed="'+held+'"':'disabled')+' style="--delay:'+i+';--ink:'+(['♥','♦'].includes(suit)?'#ae2444':'#192334')+'">'+(hidden?'':('<small>'+rank+'</small><b>'+suit+'</b><em>'+rank+'</em>'))+'</button>';
}
function cabinetScene(k,open,last,l){
 if(k==='orbita')return orbitCabinet(open,last);
 if(k==='video')return auroraCabinet(last,l);
 if(k==='scratch')return '<div class="ticket-stage"><div class="foil-card"><small>BIGLIETTO ISTANTANEO</small><strong>Carta dorata</strong><div class="scratch-ticket" '+(open?'data-scratch="true"':'')+'>'+(open?'Gratta qui':last?money(last.returned):'Area premio')+'</div><p>'+(open?'Sfiora la patina o premi «Gratta e scopri».':last?'Premio rivelato':'Un biglietto · un esito')+'</p></div></div>';
 if(k==='lotto')return '<div class="lotto-desk"><header><small>ESTRAZIONE RAPIDA</small><strong>10eLotto</strong></header><div class="ball-tray">'+(last?.balls||Array(20).fill(null)).map((n,i)=>'<span class="lotto-ball '+(n===last?.pick?'hit':'')+'" style="--delay:'+i+';--h:'+([189,208,262,350,37][Math.floor((n||i)/18)%5])+'">'+(n??'·')+'</span>').join('')+'</div><p>'+(last?last.summary:'Scegli un numero da 1 a 90. Verranno estratti 20 numeri.')+'</p></div>';
 if(k==='poker')return '<div class="draw-felt"><small>VIDEOPOKER</small><strong>Jacks or Better</strong><div class="draw-hand">'+(open?.hand||last?.hand||[0,0,0,0,0]).map((c,i)=>pokerCard(c,i,open,!open&&!last)).join('')+'</div><p>'+(open?'Tocca le carte da tenere · '+open.held.length+' trattenute':last?'Ritorno lordo '+money(last.returned):'Una mano di cinque carte · un cambio')+'</p></div>';
 const quote=open?currentQuote(open):null;
 return '<div class="sport-desk"><header><small>PARTITA SIMULATA</small><b>'+(open?'In campo':'Prepartita')+'</b></header><div class="match-teams"><b class="team-blue">PB</b><strong>Porto Blu <i> / </i> Valle Oro</strong><b class="team-gold">VO</b></div><div class="pitch"><div class="midline"></div><div class="circle"></div><div class="penalty left"></div><div class="penalty right"></div>'+[14,29,31,44,52,48,62,69,83,72].map((x,i)=>'<i class="field-player" style="left:'+x+'%;top:'+([49,22,76,60,34,47,80,25,50,63][i])+'%;background:'+(i<5?'#70bffa':'#f5cb74')+'"></i>').join('')+'</div><p>'+(open?'Quota in diretta · '+esc(open.team)+' <b id="live-price">'+(.94/quote.prob).toFixed(2)+'</b>':last?esc(last.summary):'Quote iniziali · 1,88 / 1,88')+'</p></div>';
}
function cabinetRules(k){
 if(k==='video'&&typeof Theatre!=='undefined'&&Theatre.active()&&!Theatre.xray()){AuroraRoom.paytable();return}
 const input=document.querySelector('[data-flow="extra"] [name="stake"]');
 const unit=(k==='video'&&typeof AuroraRoom!=='undefined'&&AuroraRoom.selected())||Tables.parseMoney(input?.value)||sessionRows().at(-1)?.unit||100;
 const rows=k==='orbita'?orbitPaytable():k==='video'?[[2,'0,4×'],[3,'10×'],[4,'40×'],[5,'200×']].map(([n,m])=>line(n+' uguali da sinistra',m+' la quota di linea')).join('')+line('3 lune sul primo rullo','1 giro gratis')+line('5 stelle sulla linea centrale','+ jackpot corrente'):'';
 const ref={game:k,unit};
 openModal('Regole e pagamenti',gameNames[k],'<p>'+extraGames[k][2]+'</p><div class="accountlines">'+rows+line('Posta di riferimento',money(unit))+line('Ritorno medio al giocatore',pct(1-optimalRate(ref)))+line('Margine del banco',pct(optimalRate(ref)))+'</div><p>'+rateBasis(k)+'</p>'+(k==='video'?'<p>Un terzo della posta su ogni linea. I ritorni delle tre linee si sommano prima dell’arrotondamento al centesimo. Il giro gratuito mantiene la posta e non assegna altri giri. Il jackpot riparte da 10 € e aumenta dell’1% della posta pagata, arrotondato al centesimo.</p>':'')+btn('Torna al tavolo','close'));
}
