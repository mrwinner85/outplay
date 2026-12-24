'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),I=require('../../src/js/insights.js');
const now=new Date('2026-12-24T12:00:00');
test('days: a slip breaks the run but never the total',()=>{
 const s={checks:{'2026-12-19':'free','2026-12-20':'free','2026-12-21':'played','2026-12-22':'free','2026-12-23':'free'}},d=I.days(s,now);
 A.deepEqual([d.total,d.played,d.best,d.current],[4,1,2,2]);
});
test('days: an unmarked yesterday ends the current run',()=>{A.equal(I.days({checks:{'2026-12-22':'free'}},now).current,0);A.equal(I.days({checks:{'2026-12-23':'free'}},now).current,1)});
test('days: marking today as played ends the current run',()=>A.equal(I.days({checks:{'2026-12-23':'free','2026-12-24':'played'}},now).current,0));
test('days: runs cross months and daylight saving',()=>A.equal(I.days({checks:{'2026-03-28':'free','2026-03-29':'free','2026-03-30':'free','2026-04-01':'free'}},now).best,3));
test('window2 is null with no data and wraps midnight',()=>{
 A.equal(I.window2({}),null);
 const at=h=>new Date('2026-12-20T'+h+':10').getTime(),w=I.window2({urges:[{at:at('23')},{at:at('00')}]});A.deepEqual([w.from,w.to],[23,1]);
});
test('sentences wait for enough observations',()=>{
 A.deepEqual(I.sentences({},now),[]);
 const u=i=>({at:new Date('2026-12-1'+i+'T21:10').getTime(),start:8,end:2,outcome:'passed',points:[{m:0,v:8},{m:4+i,v:4}]});
 A.ok(!I.sentences({urges:[u(1),u(2)]},now).some(x=>x.id==='half'));
 A.equal(I.sentences({urges:[u(1),u(2),u(3)]},now).find(x=>x.id==='half').big,'6 min');
});
test('kept money follows the days, not the calendar',()=>{A.equal(Math.round(I.kept({monthly:365,checks:{'2026-12-22':'free','2026-12-23':'free'}},now)),24);A.equal(I.kept({checks:{'2026-12-22':'free'}},now),0)});
test('the statement wins over the guess',()=>A.equal(I.monthly({monthly:100,statement:{monthly:480}}),480));
test('next: an open timer comes first, then the plan',()=>{A.equal(I.next({urgeLive:{}},now).id,'live');A.equal(I.next({},now).id,'plan');A.equal(I.next({role:'family'},now).id,'talk')});
test('next: every state gets exactly one step with a reason',()=>{
 for(const b of [{},{adm:1},{adm:1,phone:1},{adm:1,phone:1,bank:1}])for(let h=0;h<24;h++){const n=I.next({safety:{next:'x'},barriers:b,journey:{signals:['evening']},lessons:Object.fromEntries([...Array(10).keys()].map(i=>[i,1]))},new Date(2026,11,24,h));A.ok(n.title&&n.why&&n.cta&&n.act)}
});
test('the lab waits during an urge and for an hour after',()=>{const t=now.getTime();A.equal(I.labWait({urgeLive:{}},t),'live');A.equal(I.labWait({urges:[{at:t-7e5}]},t),'recent');A.equal(I.labWait({urges:[{at:t-4e6}]},t),'')});
