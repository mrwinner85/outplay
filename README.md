# OUTPLAY

Web app italiana, gratuita e anonima, per chi vuole smettere di giocare d'azzardo e per chi gli sta accanto.
Tutto resta sul dispositivo: nessun account, nessun server, nessuna statistica inviata.

## Comandi

```
npm install
npm run build   # da src/ alla radice del repository
npm run serve   # http://localhost:8080, con gli stessi header di Firebase
npm test        # prove unitarie
npm run e2e     # prove nel browser (Chromium di Playwright)
```

Si modifica solo `src/`. I file nella radice (`index.html`, `bundle.*`, `sw.js`, `outplay-blocco.zip`, `version.txt`) li scrive la build e vanno committati, perché GitHub Pages pubblica la radice.

- [Architettura](docs/architettura.md)
- [Misure ed eventi](docs/misure.md)
- [Pubblicazione e ritorno indietro](docs/pubblicazione.md)
