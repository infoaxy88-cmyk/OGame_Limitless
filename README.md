# Frontiera stellare (OGame Limitless)

Browser game di strategia spaziale **single player**, ispirato alle basi di OGame (economia, costruzione, ricerca, flotte) ma senza altri giocatori, **senza limite alle colonie** e con **avamposti pirata** come avversari controllati dal computer. Tutto è disegnato in **pixel-art** in stile arcade (Galaga e simili) direttamente via codice: nessuna immagine esterna.

Nomi, grafica, testi e bilanciamento sono originali: si riprendono solo le meccaniche generali del genere.

## Giocare

Apri `docs/index.html` in un browser (nessun server, nessuna installazione). Se attivi GitHub Pages sulla cartella `docs/`, il gioco è raggiungibile online.

I font pixel (Press Start 2P, VT323) arrivano da Google Fonts: offline il gioco funziona lo stesso, con font di ripiego.

La partita si salva da sola nel browser (`localStorage`). Dal menu puoi esportarla e importarla come testo.

## Regole in breve

- **Economia**: miniere di metallo e cristallo, sintetizzatore di deuterio (carburante), centrali solari e reattore a fusione, magazzini. Senza energia le miniere rallentano.
- **Ricerca e cantiere**: il laboratorio sblocca le tecnologie, valide per tutto l'impero. Il cantiere costruisce navi e difese e richiede la Fabbrica di robot.
- **Colonie illimitate**: colonizza quanti pianeti vuoi. Dalla quinta colonia in poi produzione e ricerca di tutto l'impero calano un po' per ogni colonia, e le colonizzatrici costano di più. La ricerca Astrofisica riduce il malus.
- **Pirati**: sui pianeti non colonizzati ci sono avamposti pirata. Ognuno ha un raggio d'azione e lancia periodicamente raid sulle tue colonie vicine, con avviso in anticipo. Per eradicarne uno: spiali, simula lo scontro dalla schermata Flotte, attacca. L'avamposto sparisce, ottieni bottino e taglia, il pianeta torna colonizzabile. Col tempo ne compaiono altri, più forti quanto più cresci.
- **Tempo**: velocità da pausa a x1000 (predefinita x100). A pagina chiusa il tempo scorre a x10, fino a 7 giorni di gioco, con un riepilogo al ritorno.

## Struttura

```
src/engine.js    Motore di gioco puro (nessun DOM): economia, code, ricerca, flotte, combattimento, pirati
src/sprites.js   Sprite pixel-art (griglie a mezza larghezza, specchiate) e pianeti procedurali
src/game.js      Interfaccia, ciclo di gioco, salvataggio, campo stellare e banner animato
src/game.css     Stile retrogame
src/page.html    Pagina con i segnaposto per CSS e script
build.py         Unisce tutto in docs/index.html
docs/index.html  Gioco pronto da aprire (generato)
tests/           Simulazioni da riga di comando del motore
```

Dopo aver modificato `src/`, rigenera la pagina:

```
python3 build.py
```

## Test del motore

Servono solo Node.js (nessuna dipendenza).

```
node tests/scenario.js                  # spia, attacco, colonizzazione, trasporto, determinismo, catch-up di 30 giorni
node tests/bot.js 7 1500 full 12        # partita automatica: seed, ore di gioco, modalità, colonie massime
```

Il motore è deterministico: salvando e ricaricando lo stato si ottiene lo stesso sviluppo.

## Dove regolare il bilanciamento

Tutto in `src/engine.js`:

| Cosa | Dove |
|---|---|
| Costi e crescita di edifici, ricerche, navi, difese | tabelle `BLD`, `TECH`, `SHIP`, `DEF` in cima al file |
| Malus colonie | `empireFactor` (0,03 per colonia oltre la quarta) |
| Forza degli avamposti | `pirateBase` |
| Frequenza dei raid, raggio, preavviso | `spawnRaid` (intervalli in ore), `reachOf`, durata del volo |
| Densità iniziale degli avamposti | `newGame` (probabilità 0,02 per pianeta) |
| Crescita dei pirati e ricomparsa | `pirateCap`, `process`, `spawnOutpost` |
| Saccheggio e bottino | `handleRaid`, `doAttack`, `lootRate` |

## Idee per il futuro

Effetti sonori, altri tipi di missione (riciclaggio, esplorazione), luna e stazioni orbitali, tecnologie di difesa più profonde, pirati con comportamenti diversi, statistiche e obiettivi a lungo termine.
