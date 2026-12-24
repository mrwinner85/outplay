// The journeys a person actually makes, end to end.
import {suite,seed} from './kit.mjs';
import {readFileSync} from 'node:fs';
await suite('flows',async({ok,open,go,url})=>{
 const txt=(p,q='body')=>p.locator(q).first().innerText();
 const tap=(p,name,q='body')=>p.locator(q).getByRole('button',{name,exact:false}).locator('visible=true').first().click();
 const jobs={
  async onboarding(){
   const p=await open({state:'new'});ok(/smonti tu/.test(await txt(p,'#main')),'landing headline');
   await tap(p,'Fai passare l’ora');await p.waitForFunction(()=>/restano a zero/.test(document.querySelector('#hour-f').textContent),null,{timeout:15000});ok(!/NaN|undefined/.test(await txt(p,'#hour')),'hour simulation text');
   await tap(p,'Comincia');await tap(p,'Gioco io','#dialog');let n=0;
   for(;n<16&&await p.locator('#dialog[open]').count();n++){const opt=p.locator('#dialog :is(.journey-opt,.option,.chip):visible');const hold=p.locator('#dialog [data-act*="pledge"]:visible,#dialog [class*="hold"]:visible').first();
    ok(await p.evaluate(()=>{const d=document.querySelector('#dialog');return d.scrollHeight-d.clientHeight<=1}),'onboarding step '+n+' fits');
    if(await hold.count()){const b=await hold.boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down();await p.waitForTimeout(2600);await p.mouse.up();await p.waitForTimeout(400);if(!await p.locator('#dialog[open]').count())break}
    else if(await opt.count()&&!await p.locator('#dialog .primary:visible').count())await opt.first().click();
    else{const pressed=await p.locator('#dialog [aria-pressed=true]').count();if(await opt.count()&&!pressed)await opt.first().click();const c=p.locator('#dialog .primary:visible').first();if(await c.count())await c.click()}
    await p.waitForTimeout(200)}
   const st=await p.evaluate(()=>({adult:s.adult,done:s.journey?.complete,pledged:!!s.journeyCard?.pledged,role:s.role}));ok(st.done&&st.role==='player','onboarding completes in '+n+' steps '+JSON.stringify(st));ok(!p.errors.length,'onboarding '+p.errors);
  },
  async urge(){
   const p=await open({state:'rich'});await p.locator('#tabs [data-act=impulse]').click();await p.locator('#u-level').fill('8');await p.waitForTimeout(100);
   await p.evaluate(()=>{s.urgeLive.at-=5*60000;s.urgeLive.points[0].m=0;save()});await p.locator('#u-level').fill('3');ok(/M/.test(await p.locator('.w-line').getAttribute('d')),'curve is drawn');
   await p.reload();ok(await p.evaluate(()=>!!s.urgeLive),'timer survives a reload');await p.waitForTimeout(300);if(!await p.locator('#urge[open]').count())await p.locator('#tabs [data-act=impulse]').click();await tap(p,'È finita','#urge');await tap(p,'È passata','#urge');
   const u=await p.evaluate(()=>s.urges[0]);ok(u.start===8&&u.end===3&&u.outcome==='passed','urge recorded '+JSON.stringify(u));ok(/8/.test(await txt(p,'#urge h2')),'urge summary');
   await p.evaluate(()=>handler('urge-close'));await go(p,'laboratorio');await p.evaluate(()=>handler('table:roulette'));await p.waitForTimeout(200);ok(/appena passata/.test(await txt(p,'#main')),'lab waits after an urge');
  },
  async relapse(){
   const p=await open({state:'rich'}),free=await p.evaluate(()=>Insights.days(s).total);await tap(p,'Ho giocato con soldi veri');await tap(p,'Sera','#dialog');await tap(p,'50–200','#dialog');await tap(p,'Salva','#dialog');ok(/prossime ore/.test(await txt(p,'#dialog')),'relapse next steps');
   const r=await p.evaluate(()=>({c:s.checks[day()],e:s.entries[0],t:Insights.days(s).total}));ok(r.c==='played'&&r.e.type==='relapse'&&r.t===free,'relapse keeps the earned days');
  },
  async money(){
   const p=await open({state:'rich'});await go(p,'soldi');await tap(p,'Incolla il testo');await p.fill('#paste','Data;Descrizione;Importo\n02/10/2026 22:10;SISAL ENTERTAINMENT;-100,00\n03/11/2026;ESSELUNGA;-60,00\n09/11/2026;SNAITECH;-50,00\n10/12/2026;SISAL ENTERTAINMENT;30,00');await p.evaluate(()=>handler('pasteread'));await p.waitForTimeout(150);
   ok(/120/.test(await txt(p,'#dialog')),'statement net 120 '+(await txt(p,'#dialog')).slice(0,200));await p.evaluate(()=>handler('statementsave'));ok(await p.evaluate(()=>s.statement.monthly)===40,'monthly average 40');ok(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('ESSELUNGA'),'raw rows are not stored');
   await go(p,'soldi');const before=await p.evaluate(()=>s.debts.length);const f=p.locator('form[data-flow=debt]');await f.locator('input').nth(0).fill('Banca <b>x</b>');await f.locator('input').nth(1).fill('500');await f.locator('.primary').click();ok(await p.evaluate(()=>s.debts.length)===before+1&&!await p.locator('#main b b').count(),'debt added and escaped');
   await p.locator('[data-act^="debtdel"]').first().click();await p.locator('#toast [data-act=undo],#toast button').click();ok(await p.evaluate(()=>s.debts.length)===before+1,'undo restores the debt');
   const o=p.locator('form[data-flow=offer]');await o.locator('.primary').click();await p.waitForTimeout(700);ok(/3\.500/.test(await txt(p,'#main')+await txt(p,'#dialog').catch(()=>'')),'bonus decoder shows the volume');ok(!p.errors.length,'money '+p.errors);
  },
  async backup(){
   const p=await open({state:'rich'}),a=await p.evaluate(()=>JSON.stringify([s.checks,s.urges,s.entries,s.goal,s.statement]));await go(p,'profilo');const [d]=await Promise.all([p.waitForEvent('download'),tap(p,'Esporta una copia')]);const file=await d.path();JSON.parse(readFileSync(file,'utf8'));
   await p.evaluate(()=>{handler('confirmdelete')});await tap(p,'Cancella per sempre','#dialog');ok(await p.evaluate(()=>!s.urges?.length&&!localStorage.getItem('radura.simulazioni.v2')),'everything is deleted');
   await go(p,'profilo');await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.setInputFiles('form[data-flow=importdata] input[type=file]',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"format":"altro"}')});await p.locator('form[data-flow=importdata] .primary').click();await p.waitForTimeout(150);ok(/Non ha funzionato/.test(await txt(p,'#toast')),'bad file is refused');
   await p.setInputFiles('form[data-flow=importdata] input[type=file]',{name:'x.json',mimeType:'application/json',buffer:readFileSync(file)});await p.locator('form[data-flow=importdata] .primary').click();await tap(p,'Sostituisci','#dialog');await p.waitForTimeout(700);ok(a===await p.evaluate(()=>JSON.stringify([s.checks,s.urges,s.entries,s.goal,s.statement])),'restored copy is identical');
  },
  async pin(){
   const p=await open({state:'rich'});await go(p,'profilo');await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.fill('form[data-flow=setpin] input[name=pin]','4821');await p.locator('form[data-flow=setpin] .primary').click();await p.waitForFunction(()=>!!s.pin);await p.reload();await p.waitForTimeout(200);
   ok(/Serve il codice/.test(await txt(p,'#main'))&&!/Prova/.test(await txt(p,'body')),'locked after reload');await p.evaluate(()=>handler('impulse'));ok(await p.locator('#urge[open]').count()===1,'help still opens when locked');await p.evaluate(()=>document.querySelector('#urge').close());
   await tap(p,'Inserisci il codice');await p.fill('form[data-flow=unlock] input','1111');await p.locator('form[data-flow=unlock] .primary').click();await p.waitForTimeout(400);ok(/sbagliato/.test(await txt(p,'#toast')),'wrong code refused');await p.fill('form[data-flow=unlock] input','4821');await p.locator('form[data-flow=unlock] .primary').click();await p.waitForTimeout(400);ok(!/Serve il codice/.test(await txt(p,'#main')),'right code opens');
  },
  async legacy(){
   // A save written by the previous release must open unchanged, with nothing lost.
   const p=await open({state:'new'}),old={profile:[0,0,3,0],entries:[{at:1765100000000,type:'note',title:'Pensiero',note:'vecchio diario'},{at:1765000000000,type:'relapse',title:'Episodio',note:'x',date:'2026-12-06'}],checks:{'2026-12-05':'free','2026-12-06':'played'},pgsi:[{at:1765000000000,score:12}],debts:[{title:'Banca',amount:900,rank:2}],safety:{next:'chiamo',contact:'S',phone:'333'},nickname:'V',monthly:200,adult:true,introduced:true,role:'player',chapter:3,quiet:true,limit:false,remind:false,start:'20:00',end:'23:00',remTime:'18:00',ex:{},prefs:{goal:'Smettere',risk:'sera'}},rows=[{id:'a1',game:'roulette',stake:100,returned:0,outcome:7,time:1765100000000,date:'2026-12-07'}];
   await p.evaluate(([o,r])=>{localStorage.clear();localStorage.setItem('radura.v1',JSON.stringify(o));localStorage.setItem('radura.simulazioni.v2',JSON.stringify({rows:r,seen:null}));history.replaceState(null,'','#percorso')},[old,rows]);await p.reload();await p.waitForTimeout(300);
   const n=await p.evaluate(()=>({s,rows:ledger().rows.length}));for(const k of ['entries','checks','pgsi','debts','safety','nickname','monthly','prefs','start','end'])ok(JSON.stringify(n.s[k])===JSON.stringify(old[k]),'legacy '+k+' kept');ok(n.rows===1,'legacy rounds kept');
   for(const h of ['oggi','andamento','soldi','protezioni','profilo','riepilogo','diario','academy','cura','esercizi','debiti']){await go(p,h);ok((await txt(p,'#main')).length>40,'old address #'+h+' leads somewhere')}ok(!p.errors.length,'legacy '+p.errors);
  },
  async checkin(){
   const p=await open({state:'rich'});await p.evaluate(()=>{s.urges=[];s.quiet=false;save();handler('table:slot')});await tap(p,'Fortissima','#dialog');await tap(p,'Entra al tavolo','#dialog');ok(/voglia così alta/.test(await txt(p,'#dialog')),'strong urge meets a pause');await tap(p,'Aspetto','#dialog');ok(await p.locator('#urge[open]').count()===1,'pause opens the timer');
  },
  async keyboard(){
   const p=await open({w:1280,h:800,state:'rich'});await p.keyboard.press('Tab');ok(/contenuto/.test(await p.evaluate(()=>document.activeElement.textContent)),'skip link comes first');await p.keyboard.press('Control+k');ok(await p.locator('#find[open]').count()===1,'ctrl+k opens search');await p.keyboard.type('banca');await p.waitForTimeout(100);await p.keyboard.press('Enter');await p.waitForTimeout(250);ok(await p.evaluate(()=>/banca/i.test((document.querySelector('dialog[open]')||document.querySelector('#main')).innerText)),'search opens a result');
   await p.keyboard.press('Escape');await p.waitForTimeout(100);ok(await p.locator('dialog[open]').count()===0,'escape closes');await p.locator('#top [data-act=impulse]').focus();await p.keyboard.press('Enter');for(let i=0;i<14;i++)await p.keyboard.press('Tab');ok(await p.evaluate(()=>document.activeElement===document.body||!!document.activeElement.closest('#urge')),'focus stays in the dialog');
   const ring=await p.evaluate(()=>{const b=document.querySelector('#urge .primary');b.focus();return getComputedStyle(b).outlineStyle});ok(ring!=='none','focus is visible');
  },
  async offline(){
   const p=await open({state:'rich',offline:true});await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForTimeout(900);await p.context().setOffline(true);p.errors.length=0;await p.reload();await p.waitForTimeout(500);ok(/senza/.test(await txt(p,'#main')),'opens offline');
   await p.locator('#tabs [data-act=impulse]').click();ok(await p.locator('#urge[open]').count()===1,'urge mode offline');await p.evaluate(()=>document.querySelector('#urge').close());for(const h of ['capitoli','soldi','protezioni','aiuto'])await go(p,h);ok(await p.evaluate(()=>document.fonts.check('16px Archivo')),'font offline');
  },
  async reduced(){
   const p=await open({state:'rich',reducedMotion:'reduce'});await p.waitForTimeout(300);ok(await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getComputedTiming().duration>50).length)===0,'no running animations with reduced motion');
  }
 };
 const pick=process.env.FLOW?.split(','),q=Object.entries(jobs).filter(([k])=>!pick||pick.includes(k));
 const lane=async()=>{for(let j;(j=q.shift());)try{await j[1]()}catch(e){ok(false,j[0]+' stopped: '+e.message.split('\n').slice(0,4).join(' | '))}};await Promise.all([lane(),lane(),lane()]);
});
