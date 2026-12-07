'use strict';
/* Articoli illustrati: come funziona davvero il gioco d'azzardo */
const Articles=(()=>{
 const A=[
 {id:'margine',img:'zero',tag:'Il banco',min:3,title:'Il banco non ha bisogno di barare',lead:'Non serve truccare niente. Basta una casella verde, e il tempo fa il resto.',
  body:[['Una casella in più','Sulla roulette europea ci sono 37 numeri, ma se indovini ti pagano come se fossero 36. Quella differenza è lo zero: il 2,7% di ogni puntata resta al banco. Non a ogni giro: in media. Ed è proprio la media che conta, perché tu giochi tante volte.'],
   ['Vinci spesso, perdi sempre','Su rosso o nero vinci quasi una volta su due. Sembra un gioco alla pari, e nel singolo giro quasi lo è. Ma ogni 100 € che passano sul tavolo, 2,70 € non tornano indietro. In una serata fai passare sul tavolo molti più soldi di quelli che hai in tasca, perché rigiochi le vincite.'],
   ['Nelle slot è peggio','Una slot online trattiene di solito dal 4 al 6% di ogni puntata, quelle da bar molto di più. E gira ogni tre secondi: in un’ora sono centinaia di puntate. Il margine sembra piccolo, la velocità lo moltiplica.']],
  key:['Il margine è scritto nelle regole: non è sfortuna','Più giochi, più il risultato si avvicina alla perdita prevista','Nessun sistema di puntate cambia il margine'],cta:['Guardalo alla roulette','table:roulette']},
 {id:'quasi',img:'near',tag:'I trucchi',min:3,title:'La quasi vincita è una sconfitta travestita',lead:'Due simboli uguali e il terzo che si ferma un soffio più in là. Hai perso. Ma il tuo cervello non la pensa così.',
  body:[['Perdere «per poco»','In una partita di calcio un palo vuol dire che ci sei andato vicino e che puoi aggiustare il tiro. In una slot no: ogni giro è deciso da un numero casuale nel momento in cui premi. Il terzo simbolo «quasi» in linea non dice niente sul giro dopo.'],
   ['Perché funziona','Gli studi con la risonanza mostrano che una quasi vincita accende le stesse aree del cervello di una vincita vera. Il risultato è paradossale: hai perso, ma ti viene più voglia di giocare ancora.'],
   ['Non capita per caso','I rulli sono disegnati perché i simboli ricchi compaiano spesso appena sopra o appena sotto la linea. È una scelta di progetto: tenerti con la sensazione di essere a un passo.']],
  key:['«Quasi» non esiste: o hai vinto o hai perso','La sensazione di esserci vicino è costruita','Il giro dopo riparte da zero, sempre'],cta:['Scoprilo sulla slot','table:video']},
 {id:'luci',img:'slotroom',tag:'I trucchi',min:3,title:'Hai «vinto» 40 centesimi puntando un euro',lead:'Luci, musica, monete che cadono. La macchina festeggia. Il tuo saldo, intanto, è sceso.',
  body:[['Le perdite travestite da vincite','Punti 1 €, ti tornano 40 centesimi. Hai perso 60 centesimi, ma la slot suona e si illumina come per una vincita. I ricercatori le chiamano «perdite mascherate da vincite», e il corpo reagisce come se avessi vinto davvero.'],
   ['Mai un suono per la perdita','Quando perdi tutto, silenzio. Quando ti torna anche solo una parte, festa. Alla fine ricordi una serata piena di «vincite» e non capisci dove siano finiti i soldi.'],
   ['Come difendersi','Guarda una sola cosa: il saldo. Non i suoni, non le scritte, non le animazioni. Nel Laboratorio, con i Raggi X accesi, te lo mostriamo giro per giro.']],
  key:['Una vincita più piccola della puntata è una perdita','I suoni premiano il gioco, non il risultato','Conta solo il saldo'],cta:['Provalo con i Raggi X','table:video']},
 {id:'cervello',img:'brain',tag:'La mente',min:4,title:'Non è debolezza: è il tuo cervello che fa il suo lavoro',lead:'La scarica non arriva quando vinci. Arriva prima, mentre aspetti. Ed è per questo che è così difficile fermarsi.',
  body:[['L’attesa vale più del premio','La dopamina, la sostanza che ci spinge a cercare qualcosa, sale soprattutto nell’incertezza: quando un premio può arrivare oppure no. Una slot è esattamente questo, ripetuto ogni tre secondi.'],
   ['Premi a sorpresa','Se un premio arrivasse ogni dieci giri, ti annoieresti presto. Se arriva quando non te lo aspetti, continui a provare. È lo stesso meccanismo che ci tiene incollati alle notifiche del telefono, solo molto più forte e con i soldi di mezzo.'],
   ['Con il tempo serve di più','Giocando spesso, il cervello si abitua. Serve puntare di più o più a lungo per sentire la stessa cosa, e le altre cose della vita sembrano più spente. Non è un difetto di carattere, ed è reversibile: dopo qualche settimana lontano dal gioco, il resto torna ad avere sapore.']],
  key:['La voglia nasce dall’incertezza, non dalla vincita','I giochi sono progettati su questo meccanismo','Con una pausa il cervello recupera'],cta:['Fai un esercizio di pausa','nav:esercizi']},
 {id:'rincorsa',img:'night',tag:'La mente',min:3,title:'«Ancora un giro e recupero»',lead:'È il pensiero più comune e più costoso. Si chiama rincorsa delle perdite, e ha una logica solo apparente.',
  body:[['I soldi persi non sono «in sospeso»','Dopo una perdita, la mente la tiene aperta come un conto da chiudere. Ma il gioco non lo sa: il prossimo giro ha le stesse probabilità di prima, e lo stesso margine a favore del banco.'],
   ['Perché si alza la puntata','Per recuperare in fretta si punta di più. Così la perdita media per giro sale proprio quando si è più stanchi e meno lucidi. È il momento in cui i conti si fanno davvero pesanti.'],
   ['La mossa che funziona','Decidere prima, a mente fredda, quanto e fino a quando. E considerare i soldi persi per quello che sono: già spesi. Fermarsi non è arrendersi, è smettere di pagare.']],
  key:['Nessun giro «deve» restituirti qualcosa','Alzare la puntata fa solo perdere più in fretta','Il limite va deciso prima, non durante'],cta:['Imposta le tue protezioni','nav:protezioni']},
 {id:'bonus',img:'bonus',tag:'Il marketing',min:3,title:'Il bonus di benvenuto non è un regalo',lead:'«100 € gratis» suona bene. Poi leggi le condizioni, e scopri chi sta regalando cosa a chi.',
  body:[['Il requisito di puntata','Quasi sempre il bonus va giocato un certo numero di volte prima di poterlo ritirare: spesso 30 o 40. Con 100 € di bonus significa far passare 3.000 o 4.000 € sulle slot. Con un margine del 5%, la perdita prevista è più alta del bonus.'],
   ['Giri gratis, abitudine vera','I giri gratuiti servono a farti provare la sensazione senza la paura di perdere. Quando finiscono, la sensazione resta, e per ritrovarla servono soldi tuoi.'],
   ['Notifiche al momento giusto','Messaggi e offerte arrivano la sera, nel fine settimana, dopo qualche giorno che non giochi. Non è un caso: è il momento in cui è più facile riportarti dentro.']],
  key:['Un bonus è un costo di acquisizione: lo ripaghi giocando','Leggi sempre quante volte va rigiocato','Disattiva notifiche e mail promozionali'],cta:['Vedi le protezioni','nav:protezioni']},
 {id:'tempo',img:'maze',tag:'I trucchi',min:3,title:'Niente orologi, niente finestre',lead:'Nei casinò non sai mai che ore sono. Online è lo stesso, solo che il casinò ce l’hai in tasca.',
  body:[['Un posto fuori dal tempo','Luce sempre uguale, nessuna finestra, percorsi che non portano mai dritti all’uscita. Tutto è pensato perché restare sia più facile che andarsene.'],
   ['La versione digitale','Gioco rapido, autoplay, turbo, ricarica con un tocco, fiche e crediti al posto degli euro. Ogni attrito che potrebbe farti fermare a pensare è stato tolto.'],
   ['Rimettere gli attriti','Un timer, un limite di ricarica, il metodo di pagamento non salvato, il telefono in un’altra stanza. Sono piccoli ostacoli, e funzionano proprio perché ti ridanno qualche secondo per scegliere.']],
  key:['Se perdi la cognizione del tempo, non è distrazione: è progetto','Autoplay e turbo servono al banco, non a te','Ogni ostacolo che aggiungi è un secondo in più per decidere'],cta:['Prova l’autoplay nel Laboratorio','nav:laboratorio']},
 {id:'uscirne',img:'support',tag:'La strada',min:4,title:'Se ne esce. Ecco cosa aiuta davvero',lead:'Non con la sola forza di volontà, e quasi mai da soli. Ma se ne esce, e succede più spesso di quanto si creda.',
  body:[['Dirlo a qualcuno','È il passo che pesa di più e quello che cambia di più. Una persona di fiducia, il medico, un servizio dedicato: il segreto è il miglior alleato del gioco.'],
   ['Mettere distanza','Autoesclusione dai siti e dalle sale, limiti sul conto, qualcuno che ti aiuta a gestire i soldi per un periodo. Non è una punizione: è togliere benzina nei momenti in cui la voglia è più forte.'],
   ['Farsi aiutare da chi lo fa di mestiere','I servizi pubblici per le dipendenze seguono anche il gioco d’azzardo, gratis e senza giudizio. Esistono gruppi di auto-aiuto per chi gioca e per i familiari. Le ricadute capitano e non cancellano la strada fatta.']],
  key:['Parlarne è il primo passo concreto','Le barriere pratiche funzionano più dei buoni propositi','L’aiuto professionale è gratuito e riservato'],cta:['Trova aiuto e contatti','nav:aiuto']}
 ];
 let cur='';
 const read=()=>s.artRead||(s.artRead={});
 const by=id=>A.find(a=>a.id===id);
 const img=a=>'media/articoli/'+a.img+'.webp';
 const tile=(a,big)=>'<button type="button" class="art-tile'+(big?' is-big':'')+(read()[a.id]?' is-read':'')+'" data-act="art:'+a.id+'"><span class="art-ph"><img src="'+img(a)+'" alt="" loading="lazy"></span><span class="art-tx"><small>'+esc(a.tag)+' · '+a.min+' min'+(read()[a.id]?' · Letto':'')+'</small><b>'+esc(a.title)+'</b><em>'+esc(a.lead)+'</em></span></button>';
 function list(){const n=A.filter(a=>read()[a.id]).length;
  return intro('Articoli','Come funziona davvero il gioco d’azzardo, spiegato semplice. '+(n?n+' su '+A.length+' letti.':'Tre minuti l’uno.'))+'<div class="art-grid">'+A.map((a,i)=>tile(a,i===0)).join('')+'</div>';
 }
 function article(a){const i=A.indexOf(a),next=A[(i+1)%A.length];
  return '<article class="art-read"><button type="button" class="textbtn art-back" data-act="art-back">‹ Tutti gli articoli</button><div class="art-hero"><img src="'+img(a)+'" alt=""><div><small>'+esc(a.tag)+' · '+a.min+' min di lettura</small><h1>'+esc(a.title)+'</h1></div></div><p class="art-lead">'+esc(a.lead)+'</p>'+
   a.body.map(([h,p])=>'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>').join('')+
   '<div class="art-key"><small>Da portare via</small><ul>'+a.key.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul></div>'+
   '<div class="art-actions">'+btn(esc(a.cta[0]),a.cta[1])+'</div>'+
   '<div class="art-next"><small>Continua a leggere</small>'+tile(next)+'</div></article>';
 }
 function render(){const a=by(cur);return a?article(a):list()}
 function card(){const a=A.find(x=>!read()[x.id]);if(!a)return '';
  return '<section class="art-today"><div class="sectionhead"><h2>Da leggere oggi</h2>'+btn('Tutti gli articoli','nav:articoli','textbtn')+'</div>'+tile(a,true)+'</section>';
 }
 function open(id){const a=by(id);if(!a)return;cur=id;read()[id]=Date.now();save();if(page!=='articoli'){go('articoli')}else draw();window.scrollTo(0,0)}
 function action(a,v){
  if(a==='art'){open(v);return true}
  if(a==='art-back'){cur='';draw();window.scrollTo(0,0);return true}
  if(a==='nav'&&v==='articoli'){const was=cur;cur='';if(was&&page==='articoli'){draw();window.scrollTo(0,0);return true}}
  return false;
 }
 return {page:render,card,action,reset(){cur=''}};
})();
