// Runs every suite in its own process, a few at a time.
import {readdirSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {availableParallelism} from 'node:os';
const dir=new URL('./',import.meta.url),pick=process.argv.slice(2),GAMES=['scratch','video,lotto','slot,poker','pioggia,sport','blackjack,orbita','baccarat'],
 // Tables animate a lot: they run in small groups so that timing stays reliable.
 q=readdirSync(dir).filter(f=>f.endsWith('.e2e.mjs')&&(!pick.length||pick.some(p=>f.includes(p)))).flatMap(f=>f.startsWith('games')?[...GAMES.map(g=>[f,{GAMES:g}]),...['390x844','1440x900'].flatMap(SIZE=>['0','1'].map(X=>[f,{GAMES:'roulette',SIZE,X}]))]:[[f,{}]]);
let bad=0;const one=async()=>{for(let f,env;[f,env]=q.shift()||[],f;){const c=spawn(process.execPath,[new URL(f,dir).pathname],{env:{...process.env,...env}});let out='';c.stdout.on('data',d=>out+=d);c.stderr.on('data',d=>out+=d);const code=await new Promise(r=>c.on('close',r));if(code)bad++;process.stdout.write(out)}};
await Promise.all(Array.from({length:Math.max(2,Math.min(3,availableParallelism()-1))},one));process.exit(bad?1:0);
