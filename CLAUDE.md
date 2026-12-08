# Sorbillo's Nightmare — gioco per svelare il regalo a Mattia (Matty)

Minigioco web per svelare un regalo a un amico di Guido. Stato al 07/12/2026:
**solo impianto**, il gioco è ancora da costruire. Regole e materiali sono
decisi: si parte dalla prova con marinara, margherita, capricciosa.

## Il gioco (come l'ha chiesto Guido)

- Protagonista: un pizzaiolo con la base della pizza in mano, si muove solo a
  destra e sinistra.
- Il gioco chiede una pizza (es. margherita). Dall'alto cadono ingredienti
  (mozzarella, basilico, ciliegie, pomodoro, pesce…): vanno presi **solo quelli
  giusti**.
- Se prende un ingrediente sbagliato **perde**: compare un'immagine (fornita da
  Guido) e la scritta **"Si proprio nu Sorbillo"**.
- Se un ingrediente giusto **cade a terra** senza essere preso, **perde**
  (deciso da Guido, 07/12/2026).
- Le **prime due partite sono impossibili da vincere**: la velocità di caduta
  aumenta esponenzialmente finché il giocatore non si lascia sfuggire un
  ingrediente (deciso da Guido, 07/12/2026). La terza è un po' più semplice.
- Una partita è una sequenza di ordinazioni (pizze in ordine ciclico). Prima di ogni
  ordine compare l'ordine al centro; solo al primo c'è il conto 3-2-1. Un ordine è
  completo quando sono presi tutti i suoi ingredienti. **Si vince dopo 5 ordinazioni
  completate** (Guido, 07/12/2026); nelle prime due partite la vittoria è disattivata.
- **Aiuto**: dopo 3 partite perse di fila (contatore `sorbillo_perse` in
  `localStorage`, azzerato alla vittoria) la partita successiva è facile: solo
  marinara e margherita, velocità costante, pochi ingredienti sbagliati (15%). Resta
  facile finché non vince (Guido, 07/12/2026).
- Gli ingredienti sono scritti senza articolo; l'articolo ("il pesce", "le olive")
  compare solo nel messaggio di game over (Guido, 07/12/2026).
- Alla vittoria si svela il regalo.
- **Prova**: marinara, margherita, capricciosa. **Produzione**: più pizze.

## Materiali e decisioni

1. Immagine del game over: `img/sorbillo_gameover.png`, caricatura del pizzaiolo
   con la pizza con l'ananas. Guido l'ha fornita il 07/12/2026 su fondo verde
   messo apposta per il ritaglio: verde già tolto (PNG trasparente), ridotta a
   900×714, 850 KB. L'originale col verde è nel commit 6141f1b.
2. Cosa si svela alla vittoria: una gift card del ristorante Pepe in Grani
   (menu degustazione "Scoperta" per 2 persone, scade il 07/06/2027). L'originale
   è in `privato/giftcard_originale.png`, **fuori da git** perché contiene il
   codice del voucher: chi ha il codice può prenotare. Con Pages il sito è
   pubblico e il codice si leggerebbe anche dal sorgente, senza vincere.
   **Deciso (Guido, 07/12/2026): sul sito va la card col codice coperto**; il
   codice Guido lo manda a Mattia a parte. Fatto: `img/giftcard.png` è la copia
   con il riquadro del codice coperto (verificata a vista); versionare solo quella. L'8/12/2026, alla consegna, l'originale è
   stato online per pochi minuti su richiesta di Guido, poi tolto e cancellato
   dalla cronologia con un force push. Alla chiusura cancellare il repo, non solo
   renderlo privato.
3. Il conteggio delle partite **sopravvive al ricaricamento** della pagina:
   salvarlo in `localStorage` (deciso da Guido, 07/12/2026). Chi ricarica non
   torna alla prima partita impossibile.

4. Musica di sottofondo: `audio/musica.mp3` (Aurelio Fierro, "'A pizza", ricavata
   da un file di Guido, mono 96 kbps). **Deciso (Guido, 07/12/2026): niente
   problemi di diritti, il sito serve one shot per consegnare il regalo l'8/12/2026
   e poi viene chiuso** (repo/Pages da disattivare dopo la consegna).
5. Grafica pixel-art 16 bit disegnata nel codice (`sprites.js`), nessuna immagine
   esterna oltre al game over e alla gift card.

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

## Fase locale (prima di andare online)

Guido vuole prima giocarci in locale dal telefono via Tailscale; si va online
solo quando lo convince.

- Vhost nginx di sviluppo: porta **8019**, file `regalo-mattia.conf` (non
  versionato, specifico della macchina; nega `privato/` e `riferimenti/`).
  Installazione, da far eseguire a Guido (servono i permessi di root):
  ```
  sudo cp regalo-mattia.conf /etc/nginx/sites-available/
  sudo ln -sf /etc/nginx/sites-available/regalo-mattia.conf /etc/nginx/sites-enabled/
  sudo nginx -t && sudo systemctl reload nginx
  ```
  Prova rapida senza root: `python3 -m http.server 8019` (muore con la
  sessione e serve anche `privato/`: solo per pochi minuti).
- Vhost attivo dal 07/12/2026. **Le sessioni di Claude creano file con umask
  0077** (leggibili solo da guido) e nginx risponde 404/403: dopo aver creato
  file o cartelle, `chmod 664` sui file e `775` sulle cartelle (non su
  `privato/`, che resta 700). Verifica: `curl -s -o /dev/null -w '%{http_code}'
  http://127.0.0.1:8019/<file>` deve dare 200.
- L'indirizzo tailnet **non va scritto in file versionati** (lezione da
  gioco_barbara, dove è stato tolto prima del push).
- Niente cache aggressiva: dopo ogni modifica Guido ricarica dal telefono.

## Pubblicazione (solo quando Guido dice di andare online)

- Repo GitHub: `Turk162/sorbillosnightmare` (da creare, con conferma di Guido).
- Pages dal branch `main`, cartella radice. URL previsto:
  `https://turk162.github.io/sorbillosnightmare/`.
- Cartella locale: `/mnt/dev/regalo_mattia`.

## Verifica

Playwright con viewport da telefono: la pagina rende, si arriva sia al game over
sia alla vittoria, console senza errori. L'audio su iPhone non si verifica da qui:
va provato da Guido sul telefono.
