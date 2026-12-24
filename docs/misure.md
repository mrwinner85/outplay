# Misure ed eventi

OUTPLAY promette di non inviare niente. Per questo gli eventi restano nello stato locale e servono prima di tutto alla persona. Le misure sotto si calcolano da lì; per averle in forma aggregata servirebbe un consenso esplicito e una scelta di prodotto, oggi non presente.

| Domanda | Misura | Dove si legge |
|---|---|---|
| La voglia viene attraversata? | voglie chiuse senza giocare su voglie aperte | `s.urges[].outcome` |
| Aspettare serve? | differenza media fra inizio e fine, minuti per dimezzare | `s.urges[].points` |
| Le difese salgono? | difese attive su 7, giorni fra la prima e la terza | `s.barriers` (data di attivazione) |
| Arriva un piano? | piano scritto entro il primo giorno | `s.safety.next` |
| Le persone tornano per sé? | giorni segnati negli ultimi 30 | `s.checks` |
| Il Laboratorio insegna? | voglia all'uscita rispetto all'ingresso, trucchi scoperti | `s.labSession.checkin`, voci `debrief` |
| Si passa a un aiuto umano? | riepilogo aperto o stampato | pagina `riepilogo` |

Misure di guardia, che non devono salire: minuti nel Laboratorio per sessione, ricariche di soldi finti, sessioni iniziate nell'ora dopo una voglia. **Il tempo passato in OUTPLAY non è un obiettivo.**

Non si usano: strisce che si azzerano, perdita di progressi, scarsità, confronti con altri, notifiche che richiamano.
