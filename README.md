# CHRONOS — Prigionieri del tempo

Applicazione web per l’avventura cooperativa di Capodanno 2026/2027. Tre agenti devono uscire dal ciclo del 21 dicembre, recuperare quattro pezzi stampati in 3D, incastrarli per ricostruire il Cubo temporale e sincronizzare la macchina con il nuovo anno. Le quattro sfide alternano esplorazione fisica e interazione con la centrale.

Apri la regia con ⌘⌥R e usa **Squadra → Salva nomi** per personalizzare i tre agenti. I nomi sono memorizzati nel browser, separatamente per localhost e GitHub Pages. I campi vuoti ripristinano i valori predefiniti. Il file facoltativo `team.local` contiene un array JSON di tre nomi in ordine Analista, Tecnico, Custode. È ignorato da Git. I nomi vengono inclusi nel server di sviluppo e nella copia privata CHRONOS.html. Pubblicare solo dist. I valori già personalizzati nel browser hanno precedenza.

La prova 03 conserva gli appoggi dei tre partecipanti. I salvataggi della precedente griglia in corso ripartono dalla prima istruzione e conservano i pezzi ottenuti. Il sito non usa sensori. La conferma è manuale.

## Architettura

- **Postazione** — Mac collegato alla TV in formato 16:9. Mouse e tastiera per la squadra, scorciatoie con Command per la regia. Il browser riceve i comandi da entrambe le tastiere.
- **Client** — Vue 3, Pinia, TypeScript, Sass, GSAP e Vite. Canvas per i fuochi e i coriandoli. Web Audio per gli applausi sintetici del finale.
- **A.R.I.A.** — Serie di tre domande per sfida modificabili dalla regia, con aiuti dedicati al prologo e al finale. La selezione mostra la risposta e avvia la lettura italiana tramite Web Speech API. Nessun microfono, immissione libera, modello generativo o chiave API.
- **Persistenza** — Partita e simulazione hanno spazi localStorage separati (v2). I progressi v1 rimangono separati e non sono importabili. L’esportazione JSON contiene lo stato della partita, esclusi i file audio.
- **Distribuzione** — Il workflow GitHub Pages esegue build e test su ogni push a main e pubblica solo dist. Configurare GitHub Actions come sorgente in Settings → Pages. Le soluzioni degli enigmi sono leggibili nel codice lato client.

## Ambiente e comandi

Usare Node.js 24 e npm nella radice di `chronos`. Il requisito minimo dichiarato è Node 22.18.

| Comando | Funzione |
|---|---|
| `npm ci` | Installa le dipendenze del lockfile su una nuova postazione |
| `npm run dev` | Avvia lo sviluppo su [127.0.0.1:5173](http://127.0.0.1:5173/) |
| `npm run build` | Controlla i tipi e rigenera il sito in `dist/` e la copia autonoma `CHRONOS.html` |
| `npm test` | Esegue i test Node e jsdom sui sorgenti e sugli artefatti appena compilati |
| `npm run preview` | Serve la build per la serata sulla stessa porta del server di sviluppo |
| `npm run offline` | Rigenera la versione portatile, sostituendo anche il contenuto principale di `dist/` |

Usare un server alla volta. Dopo modifiche ai sorgenti eseguire `npm run build && npm test`. La versione portatile condivide motore e interfaccia con quella Vue e impiega un ingresso DOM diretto. I media opzionali configurati a parte devono essere disponibili anche accanto alla copia autonoma, nei percorsi previsti.

## Mappa del codice

| File | Responsabilità |
|---|---|
| [src/config.ts](src/config.ts) | Missioni, codici, ordine, testi radio, ruoli, tempi e percorsi dei media |
| [src/game.ts](src/game.ts) | Regole, prerequisiti, convalida e ripristino dello stato |
| [src/aria.ts](src/aria.ts) | Schede narrative, ruoli, luoghi e istruzioni operative |
| [src/floor.ts](src/floor.ts) | Griglia 5 × 5, sequenza cooperativa di 18 movimenti e sincronizzazione finale |
| [src/organizer.ts](src/organizer.ts) | Anteprime isolate ed editor ARIA. Testi locali nella chiave chronos.aria.floor.v1 |
| [src/questions.ts](src/questions.ts) | Domande, risposte e selezione del gruppo pertinente |
| [src/guide.ts](src/guide.ts) | Presentazione delle fasi, pannello di aiuto e sequenza finale |
| [src/runtime.ts](src/runtime.ts) | Input, regia, temporizzazioni, persistenza e passaggi tra scene |
| [src/view.ts](src/view.ts) e [src/panel.scss](src/panel.scss) | Console, strumentazione, stili e animazioni |
| [src/audio.ts](src/audio.ts) e [src/speech.ts](src/speech.ts) | Applausi finali, risposte vocali e, nella 03, segnali e lettura automatica dei movimenti |
| [src/main.ts](src/main.ts) e [src/portable.ts](src/portable.ts) | Ingressi Vue e portatile |

I media locali vanno in `public/`. La grafica è calibrata su `public/panel.png`.
