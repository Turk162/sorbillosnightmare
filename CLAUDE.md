# Sorbillo's Nightmare — gioco per svelare il regalo a Mattia (Matty)

Minigioco web per svelare un regalo a un amico di Guido. Stato al 07/12/2026:
**solo impianto**, il gioco è ancora da costruire.

## Il gioco (come l'ha chiesto Guido)

- Protagonista: un pizzaiolo con la base della pizza in mano, si muove solo a
  destra e sinistra.
- Il gioco chiede una pizza (es. margherita). Dall'alto cadono ingredienti
  (mozzarella, basilico, ciliegie, pomodoro, pesce…): vanno presi **solo quelli
  giusti**.
- Se prende un ingrediente sbagliato **perde**: compare un'immagine (fornita da
  Guido) e la scritta **"Si proprio nu Sorbillo"**.
- Le **prime due partite sono impossibili da vincere**, la terza è un po' più
  semplice.
- Alla vittoria si svela il regalo.
- **Prova**: marinara, margherita, capricciosa. **Produzione**: più pizze.

## Da decidere a inizio costruzione (una domanda alla volta)

1. Immagine del game over: fornita il 07/12/2026, in `img/sorbillo_gameover.png`
   (1417×1110, 2,5 MB). È una caricatura del pizzaiolo con la pizza con l'ananas,
   su fondo verde pieno, da chroma key. Da decidere se togliere il verde (PNG
   trasparente) e se ridurre il peso per il telefono.
2. Cosa si svela alla vittoria: una gift card del ristorante Pepe in Grani
   (menu degustazione "Scoperta" per 2 persone, scade il 07/06/2027). L'originale
   è in `privato/giftcard_originale.png`, **fuori da git** perché contiene il
   codice del voucher: chi ha il codice può prenotare. Con Pages il sito è
   pubblico e il codice si leggerebbe anche dal sorgente, senza vincere.
   **Deciso (Guido, 07/12/2026): sul sito va la card col codice coperto**; il
   codice Guido lo manda a Mattia a parte. In costruzione: ricavare una copia
   con il riquadro del codice coperto e versionare solo quella. Il codice non va
   mai scritto in file versionati.
3. Come rendere "impossibili" le prime due partite, e se il conteggio delle
   partite sopravvive al ricaricamento della pagina (`localStorage`).
4. Cosa succede se un ingrediente giusto cade senza essere preso.

## Stack (ripreso da `/mnt/dev/regalo_rino`, gioco MotoGP per Rino)

- Sito statico: `index.html` + `style.css` + `game.js`. Niente dipendenze, niente
  build.
- `<canvas>` a tutto schermo con `devicePixelRatio` limitato a 2; overlay HTML per
  start, game over e vittoria.
- Pensato per telefono in verticale; in orizzontale avviso "ruota il telefono".
- Input con Pointer Events (touch e mouse insieme) + frecce da tastiera per i test
  da desktop.
- Sprite disegnati una volta su canvas fuori schermo (`nuovoSprite`).
- Immagini caricate da file: disegnarle nel loop quando sono pronte
  (`img.complete`), non in un callback `onload` che dipende dal timing.
- Frammenti di codice riusabili, copiati testualmente:
  `riferimenti/da_regalo_rino.js`. Non fa parte del sito: integrare in `game.js`
  e poi cancellarlo.

## Lezioni da regalo_rino

- **GitHub Pages servito dal branch, niente workflow Actions**: con entrambi i
  deploy attivi si sovrascrivevano.
- **`.nojekyll` obbligatorio** (già presente): Jekyll scartava dei PNG.
- **Audio su iPhone col tasto silenzioso inserito**: il solo Web Audio viene
  zittito. Al tocco del bottone di partenza: `navigator.audioSession.type =
  'playback'` (Safari 17+), un `<audio>` di silenzio in loop a volume 0.01 (non
  `muted`), `resume()` esplicito dell'`AudioContext`. Codice in
  `sbloccaAudioIOS()` / `avviaAudio()` nel file di riferimento. Tenere anche
  l'avviso "se non senti nulla, togli il silenzioso".
- `touchmove` con `preventDefault` (`passive: false`) per non far scorrere la
  pagina mentre si gioca.

## Pubblicazione

- Repo GitHub: `Turk162/sorbillosnightmare` (da creare, con conferma di Guido).
- Pages dal branch `main`, cartella radice. URL previsto:
  `https://turk162.github.io/sorbillosnightmare/`.
- Cartella locale: `/mnt/dev/regalo_mattia`.

## Verifica

Playwright con viewport da telefono: la pagina rende, si arriva sia al game over
sia alla vittoria, console senza errori. L'audio su iPhone non si verifica da qui:
va provato da Guido sul telefono.
