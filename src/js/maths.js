'use strict';
const Physics = (() => {
  const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const symbols=['Ciliegie','Limone','Trifoglio','Campana','Diamante','Sette'];
  const triples=[6,10,15,22,34,52];
  // Luna d'Oro features: Respin della Luna, Lune scatter (3 = giri gratis)
  const SLOT={respin:4,moon:5,free:8,mult:2};
  const names={red:'Rosso',black:'Nero',even:'Pari',odd:'Dispari',low:'1–18',high:'19–36',d1:'1–12',d2:'13–24',d3:'25–36'};
  const color=n=>n===0?'green':order.indexOf(n)%2?'red':'black';
  const betName=b=>names[b]??('Numero '+b);
  function wheelPay(b,n) {
    if(/^\d+$/.test(b))return +b===n?36:0;
    if(n===0)return 0;
    if(b[0]==='d')return Math.ceil(n/12)===Number(b[1])?3:0;
    const wins={red:color(n)==='red',black:color(n)==='black',odd:n%2===1,even:n%2===0,low:n<=18,high:n>=19};
    return wins[b]?2:0;
  }
  function reelPay([a,b,c]) {
    if(a!==b)return 0;
    return a===c?triples[a]:.5;
  }
  const pool=new Uint32Array(1024);let offset=pool.length;
  function random(n){
    const limit=2**32-2**32%n;let value;
    do{if(offset===pool.length){crypto.getRandomValues(pool);offset=0}value=pool[offset++]}while(value>=limit);
    return value%n;
  }
  function slotLine(stake,mult=1){
    const o=[random(6),random(6),random(6)];let respin=null;
    if(o[0]===o[1]&&o[2]!==o[0]&&random(SLOT.respin)===0){respin=o[2];o[2]=random(6)}
    return {outcome:o,respin,returned:Math.round(stake*reelPay(o)*mult)};
  }
  function slotSpin(stake){
    const base=slotLine(stake);
    const moons=[0,1,2].map(()=>random(SLOT.moon)===0?(random(2)?0:2):-1);
    const free=moons.every(m=>m>=0)?Array.from({length:SLOT.free},()=>slotLine(stake,SLOT.mult)):null;
    return {...base,moons,free,returned:base.returned+(free?free.reduce((a,f)=>a+f.returned,0):0),lineReturned:base.returned};
  }
  function slotRate(u){
    const S=triples.reduce((a,b)=>a+b,0),r=1/SLOT.respin;
    const base=(S*u+30*Math.round(u/2)+30*r*(S/6*u-Math.round(u/2))/6)/216/u;
    const free=SLOT.mult*(S+15+30*r*(S/6-.5)/6)/216;
    return 1-(base+SLOT.free*free/SLOT.moon**3);
  }
  function settle(game,bet,stake){
    if(game==='slot'){const r=slotSpin(stake);return {id:crypto.randomUUID(),time:Date.now(),date:day(),game,bet,stake,outcome:r.outcome,returned:r.returned,lineReturned:r.lineReturned,respin:r.respin,moons:r.moons,free:r.free}}
    const outcome=game==='roulette'?random(37):[random(6),random(6),random(6)];
    const multiplier=game==='roulette'?wheelPay(bet,outcome):reelPay(outcome);
    return {id:crypto.randomUUID(),time:Date.now(),date:day(),game,bet,stake,outcome,returned:Math.round(stake*multiplier)};
  }
  function totals(rows){return rows.reduce((a,r)=>({stake:a.stake+r.stake,returned:a.returned+r.returned,net:a.net+r.returned-r.stake,count:a.count+1}),{stake:0,returned:0,net:0,count:0})}
  return {SLOT,slotSpin,slotRate,random,order,symbols,triples,names,color,betName,wheelPay,reelPay,settle,totals};
})();
