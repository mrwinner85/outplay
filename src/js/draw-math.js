'use strict';
const slotLines=()=>Array.from({length:3},()=>Array.from({length:5},()=>Physics.random(5)));
function videoPay(grid,unit,pot){
 let credits=0,near=false;const runs=[];
 for(const line of grid){let run=1;while(run<5&&line[run]===line[0])run++;runs.push(run);credits+=linePay[run]*unit/3;near ||= run===4}
 const jackpot=grid[1].every(x=>x===1);
 return {runs,returned:Math.round(credits)+(jackpot?pot:0),near,jackpot,bonus:grid.every(line=>line[0]===0)};
}
function shuffled(n){const arr=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){const j=Physics.random(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const face=c=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'][c%13]+['♠','♥','♦','♣'][Math.floor(c/13)];
function pokerPay(hand){const ranks=hand.map(c=>c%13),counts=ranks.map(r=>ranks.filter(v=>v===r).length),unique=[...new Set(ranks)].sort((a,b)=>a-b);
 const royal=unique.join()==='0,9,10,11,12',straight=unique.length===5&&(unique[4]-unique[0]===4||royal),flush=hand.every(c=>Math.floor(c/13)===Math.floor(hand[0]/13));
 if(straight&&flush)return royal?250:50;if(counts.includes(4))return 25;if(counts.includes(3)&&counts.includes(2))return 9;if(flush)return 6;if(straight)return 4;if(counts.includes(3))return 3;if(counts.filter(x=>x===2).length===4)return 2;return Number(ranks.some((r,i)=>counts[i]===2&&(r===0||r>=10)))}
