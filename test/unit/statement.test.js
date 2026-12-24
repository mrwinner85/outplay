'use strict';
const {test}=require('node:test'),A=require('node:assert/strict'),S=require('../../src/js/statement.js');
test('amounts in the forms Italian banks use',()=>{for(const [t,v] of [['1.234,56',1234.56],['-50,00 €',-50],['1,234.56',1234.56],['(20,00)',-20],['50,00-',-50],['1.000',1000],['12.50',12.5],['€ 5',5],['−7,5',-7.5]])A.equal(S.amount(t),v,t);A.ok(Number.isNaN(S.amount('abc')))});
test('dates',()=>{A.equal(S.date('05/12/2026').day,'2026-12-05');A.equal(S.date('5.12.26').day,'2026-12-05');A.deepEqual(S.date('2026-12-05 23:14:00'),{day:'2026-12-05',hour:23});A.equal(S.date('32/12/2026'),null);A.equal(S.date('ciao'),null)});
test('csv: quotes, separators, blank lines',()=>A.deepEqual(S.csv('a;b\r\n"x;1";"di ""lui"""\r\n\r\n'),[['a','b'],['x;1','di "lui"']]));
test('two columns, debit and credit',()=>{
 const r=S.scan(S.csv('Conto 123\nData;Causale;Addebiti;Accrediti\n01/11/2026;PAGAMENTO POS SISAL.IT;50,00;\n02/11/2026;SUPERMERCATO;30,00;\n03/11/2026;BONIFICO DA SNAITECH SPA;;20,00\n'));
 A.equal(r.read,3);A.deepEqual(r.found.map(x=>x.amount),[-50,20]);const s=S.summary(r.found);A.deepEqual([s.out,s.back,s.net,s.monthly],[50,20,30,30]);
});
test('one signed column, comma separated, with times',()=>{
 const r=S.scan(S.csv('Type,Completed Date,Description,Amount\nCARD,2026-10-03 22:41:00,Bet365,-100.00\nCARD,2026-12-04 23:01:00,Eurobet,-50.00\n'));
 A.deepEqual(r.found.map(x=>x.hour),[22,23]);A.equal(S.summary(r.found).span,3);A.equal(S.summary(r.found).monthly,50);
});
test('pasted rows without a header',()=>A.equal(S.scan(S.csv('01/11/2026\tGoldbet\t-25,00')).found[0].amount,-25));
test('ordinary shops are not gambling',()=>{for(const t of ['ESSELUNGA MILANO','FARMACIA SAN GIORGIO','AMAZON EU','ENEL ENERGIA','STIPENDIO','TRENITALIA'])A.equal(S.operator(t),null,t)});
test('doubtful names are flagged and left out',()=>{const r=S.scan(S.csv('data;descrizione;importo\n01/11/2026;SKRILL LTD;-40,00'));A.equal(r.found[0].on,false)});
