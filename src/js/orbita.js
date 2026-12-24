'use strict';
let orbitTurning=null;
const orbitDoorsNames=['Vela','Arco','Eco'];
function finishOrbit(row){
 const value=orbitDial[row.orbitSector],bonus=value==='bonus',multiple=bonus?row.doors[row.door]:value;
 row.returned=orbitReturn(row.stake,row.orbitSector,multiple);
 row.summary=bonus?'Portello '+orbitDoorsNames[row.door]+' · '+multiple+'× lordo':multiple===0?'Spicchio in ombra · 0×':multiple===1?'Ritorno della posta · 1×':'Spicchio corona · 3×';
 row.explanation=bonus?'Il portello '+orbitDoorsNames[row.door]+' celava '+multiple+'×. Prima di aprirlo, ciascun portello aveva una possibilità su tre di contenere 14×. La scelta cambiava il premio rivelato, ma il valore atteso era identico.':multiple===0?'Quattordici dei 24 spicchi non pagano. La ruota riparte dalla stessa distribuzione a ogni giro.':multiple===1?'La luce segna un accredito pari alla tua posta. Il tuo guadagno su questo giro è zero.':'Hai ricevuto tre volte la posta, compresa la fiche iniziale. Tre spicchi su 24 danno questo risultato.';
 row.reveal=row.explanation;
}
function orbitPaytable(){
 return line('Ombra · 14 su 24','0×')+line('Anello · 6 su 24','1× lordo')+line('Corona · 3 su 24','3× lordo')+line('Portelli · 1 su 24','3×, 7× o 14× lordo')+line('Media lorda su 24 fiches','23 fiches');
}
function orbitBonusControls(open){
 if(open.id===orbitTurning)return '<p class="orbit-choice-hint">La ruota sta rallentando…</p>';
 return '<fieldset class="orbit-doors"><legend>Scegli un portello</legend><p>Rivela uno dei tre moltiplicatori senza aggiungere fiches.</p><div>'+orbitDoorsNames.map((name,i)=>'<button type="button" data-act="orbitdoor:'+i+'"><span class="orbit-portal portal-'+i+'" aria-hidden="true"></span>'+name+'</button>').join('')+'</div></fieldset>';
}
function orbitFace(){
 // Each wedge and its label are rotated together. Index zero is centered under the pointer.
 const r=96,sin=Math.sin(Math.PI/24),cos=Math.cos(Math.PI/24);
 const wedge='M 100 100 L '+(100-r*sin)+' '+(100-r*cos)+' A '+r+' '+r+' 0 0 1 '+(100+r*sin)+' '+(100-r*cos)+' Z';
 const colors={0:'#19383f',1:'#137b86',3:'#9c4c37',bonus:'#f5cb74'};
 return '<svg class="orbit-face" role="img" aria-label="Ruota di 24 spicchi" viewBox="0 0 200 200">'+orbitDial.map((n,i)=>'<g transform="rotate('+i*15+' 100 100)"><path d="'+wedge+'" fill="'+colors[n]+'" stroke="#b1d3c3" stroke-width=".45"/><path d="M100 8v4" stroke="#e4ebe1" opacity=".85"/><text x="100" y="28" text-anchor="middle" fill="'+(n==='bonus'?'#332111':'#fff7df')+'" font-size="'+(n==='bonus'?11:9)+'" font-weight="700">'+(n==='bonus'?'✧':n)+'</text></g>').join('')+'<circle cx="100" cy="100" r="61" fill="none" stroke="#b6cec6" stroke-width=".7"/><circle cx="100" cy="100" r="52" fill="none" stroke="#e8d29c" stroke-dasharray="1 6" stroke-width="1"/></svg>';
}
function orbitCabinet(open,last){
 const row=open||last,rolling=!!row&&row.id===orbitTurning,sector=row?.orbitSector||0;
 const revealed=!rolling&&!open&&Array.isArray(last?.doors)&&Number.isInteger(last.door)?'<div class="orbit-revealed" aria-label="Premi sotto i tre portelli">'+last.doors.map((value,i)=>'<span class="'+(i===last.door?'selected':'')+'">'+orbitDoorsNames[i]+' <b>'+value+'×</b>'+(i===last.door?' · scelto':'')+'</span>').join('')+'</div>':'';
 const message=rolling?'Ruota in movimento':open?'Si aprono i portelli':last?last.summary:'Un solo spicchio apre i portelli';
 return '<div class="orbit-stage"><div class="orbit-stage-top"><span>GAME SHOW</span><i></i><span>OUTPLAY</span></div><header><h2>Orbita</h2><p>La ruota dei portelli</p></header><div class="orbit-machine"><div class="orbit-ring"><div class="orbit-disk '+(rolling?'orbit-rolling':'')+'" style="--landing:'+(-sector*15)+'deg">'+orbitFace()+'</div><div class="orbit-hub" aria-hidden="true"><i></i><b>O</b></div><div class="orbit-pointer" aria-hidden="true"></div></div></div><p class="orbit-caption" role="status">'+message+'</p>'+revealed+'<div class="orbit-key"><span>Ombra <b>0×</b></span><span>Anello <b>1×</b></span><span>Corona <b>3×</b></span><span>Portelli <b>Bonus</b></span></div></div>';
}
