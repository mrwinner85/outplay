'use strict';
const Physics = (() => {
  const order=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  const symbols=['Ciliegie','Limone','Trifoglio','Campana','Diamante','Sette'];
  const triples=[8,12,22,30,48,66];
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
  function settle(game,bet,stake){
    const outcome=game==='roulette'?random(37):[random(6),random(6),random(6)];
    const multiplier=game==='roulette'?wheelPay(bet,outcome):reelPay(outcome);
    return {id:crypto.randomUUID(),time:Date.now(),date:day(),game,bet,stake,outcome,returned:Math.round(stake*multiplier)};
  }
  function totals(rows){return rows.reduce((a,r)=>({stake:a.stake+r.stake,returned:a.returned+r.returned,net:a.net+r.returned-r.stake,count:a.count+1}),{stake:0,returned:0,net:0,count:0})}
  return {random,order,symbols,triples,names,color,betName,wheelPay,reelPay,settle,totals};
})();
