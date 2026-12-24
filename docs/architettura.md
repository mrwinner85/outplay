# Architettura

JavaScript senza framework. `tools/build.mjs` unisce i file di `src/` nell'ordine di `tools/order.json` con esbuild; se un file non è in elenco la build si ferma.

| Parte | File |
|---|---|
| Stato, salvataggio, componenti base | `core.js` |
| Calcoli puri, provati a parte | `insights.js`, `statement.js`, `offer.js`, `lines.js`, `maths.js` |
| Guscio, navigazione, azioni | `app.js` (tabella `ACT`) |
| Pagine | `today.js`, `lab.js`, `learn.js`, `progress.js`, `money.js`, `defend.js`, `landing.js` |
| Voglia di giocare | `urge.js` |
| Tavoli del Laboratorio | `theatre.js` e un file per gioco |
| Blocco per il computer | `estensione/` |

**Stili.** I fogli storici stanno in `@layer legacy`; `ds.css` e `rooms.css` ne restano fuori e vincono sempre. Le regole di `ds.css` sono limitate alle pagine: le sale tengono il loro aspetto da casinò.

**Dati.** Tre chiavi in `localStorage`, le stesse di prima: `radura.v1` (profilo, giorni, voglie, diario), `radura.simulazioni.v2` (giocate finte), `radura.suono.v1` (audio). I campi nuovi si aggiungono e quelli vecchi non cambiano. Una prova apre un salvataggio della versione precedente e controlla che non manchi niente.

**Senza rete.** `sw.js` prende la pagina dalla rete e, se manca, usa l'ultima copia buona. Timer della voglia, difese, capitoli e numeri di telefono funzionano senza connessione.

**Sicurezza.** Content Security Policy senza script in linea né domini esterni, sia nella pagina sia negli header. Il testo scritto dalle persone passa sempre da `esc()`. Il ripristino di una copia controlla ogni campo prima di toccare i dati. Il codice di accesso è derivato con PBKDF2: tiene lontano chi prende in mano il telefono, non cifra i dati.
