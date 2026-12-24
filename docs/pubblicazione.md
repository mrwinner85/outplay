# Pubblicazione e ritorno indietro

1. `npm run build && npm test && npm run e2e`
2. Unire in `main`: GitHub Pages pubblica la radice.
3. `firebase deploy --only hosting --project outplay-it` aggiorna i siti `outplay` e `outplay-it`.

Le schede aperte leggono `version.txt` e si aggiornano da sole.

**Tornare indietro.** Su Firebase: Hosting, cronologia delle versioni, «Ripristina». Su GitHub: `git revert -m 1 <commit di unione>` e push. L'ultima versione prima della trasformazione è `a67871b`. I dati delle persone stanno sui loro dispositivi: i campi vecchi non sono stati cambiati, quindi la versione precedente li riapre; ignora quelli nuovi.
