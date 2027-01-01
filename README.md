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
- **Colonie illimitate**: colonizza quanti pianeti vuoi. Dalla quinta colonia in poi produzione e ricerca di tutto l impero calano per ogni colonia (malus di 3 punti percentuali per ogni colonia oltre la quarta, minimo 10% di efficienza); ogni livello di Astrofisica sottrae 4 punti al malus, fino a zero, e le colonizzatrici costano di più. La ricerca Astrofisica riduce il malus.
- **Pirati**: sui pianeti non colonizzati ci sono avamposti pirata. Ognuno ha un raggio d'azione e lancia periodicamente raid sulle tue colonie vicine, con avviso in anticipo. Per eradicarne uno: spiali, simula lo scontro dalla schermata Flotte, attacca. L'avamposto sparisce, ottieni bottino e taglia, il pianeta torna colonizzabile. Col tempo ne compaiono altri, più forti quanto più cresci.
- **Energia**: ogni miniera mostra consumo e produzione prima di costruire; la Panoramica ha una tabella energetica con bilancio e deficit.
- **Lune**: con Tecnologia iperspaziale 1 si costruisce una luna per pianeta (metallo 5.000.000, cristallo 1.500.000, deuterio 100.000). Edifici lunari: Base lunare (campi), Falange sensoriale (scansione a distanza degli avamposti, 5.000 deuterio), Portale iperspaziale (salto istantaneo tra lune, con ricarica). Le lune non producono, non subiscono raid e non contano come colonie.
- **Detriti**: le battaglie lasciano un campo di detriti, raccoglibile con le Riciclatrici (missione Riciclaggio).
- **Naniti**: la Fabbrica di naniti dimezza i tempi di costruzione per livello.
- **Obiettivi**: la Missione in Panoramica è una lista di 18 traguardi; quelli raggiunti non ricompaiono.
- **Pirati di tre tipi**: Razziatori (equilibrati), Predoni di deuterio (più deboli, raid frequenti che rubano soprattutto carburante), Fortezze (molto forti, bottino doppio e taglia tripla).
- **Minacce**: la scheda Minacce confronta la forza di ogni colonia con le incursioni in volo o con la stima dei pirati nel raggio.
- **Code di massa**: in Impero puoi accodare un edificio fino a un livello, o una quantità di unità, su tutte le colonie.
- **Obiettivi ripetibili**: finita la lista di 18 traguardi parte una serie di sfide (avamposti eradicati, colonie).
- **Interfaccia**: mappa a griglia del sistema, filtri e pulizia dei rapporti, scorciatoie (1-9 e 0 per le schede, [ ] per le colonie, P pausa, ? aiuto), 3 slot di salvataggio, migrazione dei vecchi salvataggi.
- **Achievement**: 85 traguardi (26 bronzo, 27 argento, 21 oro, 11 platino) nella scheda Achievement, con una barra a quattro gradi: Bronzo a 20 sbloccati, Argento a 43, Oro a 65, Platino a 85. Gli sblocchi sono permanenti e vengono salvati con la partita. Ogni achievement dà un premio in risorse (bronzo 5.000/2.500/1.000, argento ×10, oro ×100, platino ×1000, con un +5% per ogni traguardo successivo dello stesso grado), da riscuotere sulla colonia selezionata.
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

## Contenuti coperti

- **Edifici**: Terraformer (+5 campi per livello), miniere (metallo, cristallo, deuterio), Centrale solare, Centrale a fusione, Satelliti solari, Fabbrica dei robot, Cantiere navale, Laboratorio di ricerca, Depositi, Fabbrica di naniti, Base lunare, Falange sensoriale, Portale iperspaziale.
- **Ricerche**: Energetica, Laser, Ionica, Iperspaziale, Plasma, Spionaggio, Computer, Astrofisica, Rete di ricerca intergalattica, Motori (combustione, impulso, iperspazio), Armi, Scudi, Corazze.
- **Navi**: Cargo piccolo e grande, Caccia leggero e pesante, Incrociatore, Nave da battaglia, Incrociatore da battaglia, Bombardiere, Corazzata, Morte Nera, Riciclatrice, Sonda spia, Colonizzatrice.
- **Difese**: Lanciamissili, Laser leggero e pesante, Cannone Gauss, Cannone ionico, Lanciaplasma, Cupola scudo piccola e grande.
- **Flotte**: attacco, schieramento, trasporto, riciclaggio, spionaggio, colonizzazione.

## Installazione come app (PWA)

Aprendo la versione ospitata su GitHub Pages (cartella `docs/`) da smartphone, il gioco si può installare: su Android con Chrome menu ⋮ → «Installa app», su iPhone con Safari Condividi → «Aggiungi a Home». Funziona anche offline grazie al service worker (`docs/sw.js`, rigenerato da `python3 build.py`). Il salvataggio resta nel browser del dispositivo.

## Funzioni di gioco aggiuntive

- **Eventi casuali** (ogni 20-50 ore di gioco): 17 tipi tra effetti temporanei (tempesta solare, boom minerario, filone di deuterio, festival del cantiere, sciopero, guasto al reattore, tregua, stagione di raid), premi (asteroide, relitto, sussidio, scoperta) e 7 eventi con scelta da decidere entro 24 ore (soccorso, relitto sospetto, ricercatore, contrabbandiere, tassa pirata, disertore, anomalia).
- **Mercato**: scambio di risorse con commissione del 20% (5% durante la visita del mercante).
- **Comandanti**: uno per colonia (Ingegnere, Ammiraglio, Intendente, Scienziato, Capocantiere), livelli 1-3; gli slot crescono con gli achievement (1 ogni 6).
- **Campagna**: eradica tutti gli avamposti di una galassia per liberarla (premio in risorse e niente più rinascite); liberale tutte per vincere. Punteggio finale = punti + bonus rapidità.
- **Vista Colonie**: tabella di tutte le colonie (risorse, costruzioni, cantiere, forze, minaccia) con filtri, ordinamento, selezione e azioni di massa sulle colonie scelte.
- **Smartphone**: barra delle risorse fissa in alto, schede scorrevoli, pulsanti più grandi e vista a schede delle colonie.
- **Statistiche**: grafici di produzione, forze, bottino e perdite nella scheda Impero.
- **Difesa di sistema**: ricerca a livello unico, +100% a navi e difese dove tutti i pianeti del sistema sono tuoi.

Parametri di bilanciamento dei pirati: oggetto `TUNE` in `src/engine.js` (tetto di livello, frequenza dei raid, crescita dei livelli), tarati con `tests/sim.js`.

## Test del motore

Servono solo Node.js (nessuna dipendenza).

```
node tests/scenario.js                  # spia, attacco, colonizzazione, trasporto, determinismo, catch-up di 30 giorni
node tests/bot.js 7 9000 full 16 -q        # partita automatica: seme, ore di gioco, modalità (full/eco), colonie massime; colonizza anche le galassie 2 e 3 e misura la durata della campagna; --base disattiva la tecnologia avanzata (ionica, iperspazio, plasma, corazzate)
node tests/sim.js 7 12000 14            # giocatore-bot completo: economia, colonie, comandanti, mercato, attacchi, campagna
TUNE='{"capMax":20}' node tests/sim.js  # prova di altri parametri di bilanciamento
```

```
node tests/features.js                  # copertura di edifici, ricerche, navi, difese, lune, falange, portale, naniti, riciclaggio
```

Test dell'interfaccia (serve Playwright con Chromium, dopo `python3 build.py`):

```
python3 tests/ui.py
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


**Difesa di sistema** (ricerca, livello unico: 1,5M metallo, 3M cristallo, 1,5M deuterio): +100% ad attacco, scudi e struttura di navi e difese che difendono in un sistema dove ogni pianeta è del giocatore.

## Tipi di pianeta e di luna

Ogni tipo di pianeta ha effetti propri (derivati dal campo `kind`, quindi attivi anche nelle partite già salvate): terrestre metallo/cristallo +5%; oceanico cristallo +12%, deuterio +5%; desertico metallo +12%, energia +12%; vulcanico energia +25%, metallo +5%; ghiacciato deuterio +25%, energia −10%; gassoso deuterio +40%, metallo −15%, cristallo −10%. Le lune hanno un tipo che dipende dal pianeta madre: cristallina (falange +25% di portata), ferrosa (portale iperspaziale −20% di ricarica), ghiacciata (scansioni a metà costo). I salvataggi vecchi vengono completati da `migrate()` e provati in `tests/ui.py`.

## Nuovi eventi (v. dicembre)

Eventi di colonia legati al tipo di pianeta (Geyser di deuterio, Eruzione vulcanica, Tempesta di sabbia, Marea cristallina), Epidemia, Pioggia di meteoriti, Ionosfera instabile, Febbre dell'oro (metallo → cristallo/deuterio +25%, il contrario −25%) e quattro eventi con scelta: Disputa tra coloni, Flotta mercenaria (24 ore), Cartografo errante, Ricerca clandestina. Gli achievement nuovi si calcolano dallo stato salvato, quindi si sbloccano anche nelle partite in corso.

## Spedizioni di esplorazione

Missione "Spedizione" verso un punto di spazio libero: esito casuale (giacimenti, navi abbandonate, dati scientifici, mercanti, mappe di avamposti, deposito di carburante; ma anche ritardi, imboscate pirata di dimensione standard (i relitti restano in orbita al pianeta di partenza; 60% piccola: 10 cargo piccoli, 15 caccia leggeri, 2 pesanti; 30% media; 10% grande) con battaglia e, al 2%, un buco nero). Sistemi esplorati di recente rendono meno (-20% a visita nelle 48 ore, minimo 40%); l'Astrofisica aumenta ritrovamenti e spedizioni contemporanee (1 ogni 3 livelli). Funziona anche con i salvataggi esistenti: il registro `st.expd` viene creato alla prima spedizione.

## Rotte commerciali automatiche

Scheda "Rotte": scegli origine, destinazione, risorse, riserva (% del magazzino da non toccare), intervallo in ore e carico minimo. A ogni scadenza le navi da carico a casa (grandi poi piccole, o solo un tipo) partono da sole con l'eccedenza, senza superare la capacità del magazzino di destinazione (contando anche i carichi in viaggio; il controllo si può disattivare con il flag "verifica magazzino del destinatario") e pagando il carburante in deuterio. Max 50 rotte. Le partite esistenti ricevono la lista `routes` vuota alla prima apertura.

## Mercato dinamico e reliquie

I prezzi di cristallo e deuterio fluttuano ogni 6 ore (0,6x–1,7x) con un grafico nella scheda Mercato. Le reliquie si trovano nelle spedizioni e nelle rovine: 11 tipi in 3 rarità, equipaggiabili in 2 slot (+1 ogni 20 achievement), uno per tipo.

## Rovine antiche

Ogni tanto compaiono sulla mappa (rombo giallo) rovine di una civiltà scomparsa, per 7 giorni (massimo 3). Una spedizione verso quelle coordinate trattiene la flotta e propone una scelta: aprire il sigillo (55% reliquia rara e risorse, 45% crollo con perdita di un quarto delle navi), scansione prudente o ritirata. Senza risposta in 24 ore la flotta si ritira.

## Bacheca dei contratti

Scheda Contratti: fino a 5 offerte aperte, 3 attivi. Tipi: consegna di risorse, distruzione di un avamposto, respingere raid, portare un edificio o una ricerca a un livello, completare spedizioni. Ricompensa proporzionata alla produzione dell'impero.

## Comandanti con esperienza

Ogni comandante ha nome, XP e gradi (Recluta → Leggenda, +8% all'effetto per grado). Al grado Veterano si attiva la specialità scelta all'assunzione. L'XP arriva da edifici, unità, battaglie, ricerche e rotte commerciali a seconda del ruolo. I comandanti già assunti ricevono nome e XP 0 automaticamente.

## Smantellamento

Negli Edifici il pulsante «Smantella» (con conferma) riduce di un livello una struttura al 10% del costo di quel livello.

## Simulatore di battaglia

La scheda Simulatore lancia 100 battaglie di prova senza spendere nulla e senza toccare la partita: mostra le percentuali di vittoria, la durata media, le perdite e i superstiti medi. Si possono impostare unità e tecnologie di entrambi i lati. Dal rapporto di spionaggio di un avamposto il bottone «Simula» apre il simulatore con il difensore già impostato (flotta, difese e tecnologie rilevate; se le tecnologie non sono note vengono stimate dal livello) e con la tua flotta del pianeta selezionato.
