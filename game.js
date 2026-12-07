'use strict';
/* Sorbillo's Nightmare */

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const $ = id => document.getElementById(id);

// ---- Dati ----
// n = nome, a = con articolo, cad = "caduto" concordato
const ING = {
  pomodoro: { n: 'pomodoro', a: "il pomodoro", cad: 'Ti è caduto' },
  mozzarella: { n: 'mozzarella', a: "la mozzarella", cad: 'Ti è caduta' },
  basilico: { n: 'basilico', a: "il basilico", cad: 'Ti è caduto' },
  aglio: { n: 'aglio', a: "l'aglio", cad: 'Ti è caduto' },
  origano: { n: 'origano', a: "l'origano", cad: 'Ti è caduto' },
  prosciutto: { n: 'prosciutto', a: "il prosciutto", cad: 'Ti è caduto' },
  funghi: { n: 'funghi', a: "i funghi", cad: 'Ti sono caduti' },
  olive: { n: 'olive', a: "le olive", cad: 'Ti sono cadute' },
  carciofi: { n: 'carciofi', a: "i carciofi", cad: 'Ti sono caduti' },
  ananas: { n: 'ananas', a: "l'ananas", cad: 'Ti è caduto' },
  pesce: { n: 'pesce', a: "il pesce", cad: 'Ti è caduto' },
  ciliegie: { n: 'ciliegie', a: "le ciliegie", cad: 'Ti sono cadute' },
  banana: { n: 'banana', a: "la banana", cad: 'Ti è caduta' },
  fragola: { n: 'fragola', a: "la fragola", cad: 'Ti è caduta' },
  cioccolato: { n: 'cioccolato', a: "il cioccolato", cad: 'Ti è caduto' },
  gamberi: { n: 'gamberi', a: "i gamberi", cad: 'Ti sono caduti' },
};
const SBAGLIATI = ['ananas', 'pesce', 'ciliegie', 'banana', 'fragola', 'cioccolato', 'gamberi'];
const PIZZE = [
  { nome: 'Marinara',    ing: ['pomodoro', 'aglio', 'origano'] },
  { nome: 'Margherita',  ing: ['pomodoro', 'mozzarella', 'basilico'] },
  { nome: 'Capricciosa', ing: ['pomodoro', 'mozzarella', 'prosciutto', 'funghi', 'olive', 'carciofi'] },
];
const PARTITE_IMPOSSIBILI = 2;   // le prime due non si possono vincere
const CHIAVE = 'sorbillo_partite';
const CHIAVE_PERSE = 'sorbillo_perse';   // partite perse di seguito
const PERSE_PER_AIUTO = 3;               // dopo tante sconfitte di fila la partita successiva è facile
const SEMPLICI = [PIZZE[0], PIZZE[1]];   // marinara, margherita: 3 ingredienti
const ORDINI_PER_VINCERE = 5;
const T_ORDINE = 2.8, T_ORDINE_BREVE = 1.8, T_CONTO = 0.8;   // secondi: ordine in mostra, poi 3-2-1 (0,8 s l'uno)

// ---- Stato ----
let W = 0, H = 0, pausa = false;
let stato = 'attesa';            // attesa | ordine | gioco | fine
let partita = 0, pizza = null, impossibile = false, facile = false;
let o = 0, ultimoNum = 4;           // tempo nella fase 'ordine'
let ordiniFatti = 0, primoOrdine = true;
const tOrd = () => (primoOrdine ? T_ORDINE : T_ORDINE_BREVE);   // il conto 3-2-1 c'è solo al primo ordine
let t = 0, items = [], presi = new Set(), prossimo = 0;
let px = 0, targetX = 0, dito = false;
const sprites = {};

function contaPartite() { try { return parseInt(localStorage.getItem(CHIAVE), 10) || 0; } catch (e) { return 0; } }
function salvaPartite(n) { try { localStorage.setItem(CHIAVE, String(n)); } catch (e) {} }
function contaPerse() { try { return parseInt(localStorage.getItem(CHIAVE_PERSE), 10) || 0; } catch (e) { return 0; } }
function salvaPerse(n) { try { localStorage.setItem(CHIAVE_PERSE, String(n)); } catch (e) {} }
function pizzaPer(n) { const l = facile ? SEMPLICI : PIZZE; return l[(partita - 1 + n) % l.length]; }

// ---- Canvas ----
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const landscape = W > H && H < 500;
  $('ruota').classList.toggle('nascosto', !landscape);
  pausa = landscape;
  if (!px) px = targetX = W / 2;
  const u = unita();
  sfondo = spriteSfondo(Math.ceil(W / u), Math.ceil(H / u), Math.round(terraY() / u));
}
window.addEventListener('resize', resize);

function nuovoSprite(w, h, disegna) {
  const c = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  disegna(g);
  return c;
}
for (const k in ING) sprites[k] = spriteDaGriglia(GRIGLIE[k]);
const spriteGiocatore = spritePizzaiolo();
let sfondo = null;

// Un "pixel" dello sprite = u pixel dello schermo (intero, per restare nitidi)
const unita = () => (W < 400 ? 3 : 4);
function disegnaSprite(img, x, y, w, h) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, Math.round(x), Math.round(y), w, h);
}
function disegnaIng(k, cx, cy, s, etichetta) {   // etichetta: testo da scrivere sotto (o vuoto)
  disegnaSprite(sprites[k], cx - s / 2, cy - s / 2, s, s);
  if (!etichetta) return;
  ctx.font = 'bold ' + Math.max(10, s / 4.5) + 'px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
  ctx.strokeText(etichetta, cx, cy + s / 2); ctx.fillText(etichetta, cx, cy + s / 2);
}

// ---- Audio (da regalo_rino) ----
let audio = null;
let silenzio = null;
let musica = null;
const SILENZIO_WAV = 'data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
function sbloccaAudioIOS() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try {
    if (!silenzio) {
      silenzio = new Audio(SILENZIO_WAV);
      silenzio.loop = true;
      silenzio.volume = 0.01;
    }
    const p = silenzio.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
function avviaAudio() {
  if (audio) return;
  try {
    sbloccaAudioIOS();
    const AC = window.AudioContext || window.webkitAudioContext;
    const c = new AC();
    const r = c.resume();
    if (r && r.catch) r.catch(() => {});
    audio = { c };
    if (!musica) {
      musica = new Audio('audio/musica.mp3');
      musica.loop = true;
      musica.volume = 0.4;
    }
    const m = musica.play();
    if (m && m.catch) m.catch(() => {});
  } catch (e) { audio = null; }
}
function nota(freq, ritardo, dur, tipo, vol) {
  const o = audio.c.createOscillator();
  const g = audio.c.createGain();
  o.type = tipo; o.frequency.value = freq;
  o.connect(g).connect(audio.c.destination);
  const s = audio.c.currentTime + ritardo;
  g.gain.setValueAtTime(vol, s);
  g.gain.exponentialRampToValueAtTime(0.001, s + dur);
  o.start(s); o.stop(s + dur + 0.05);
}
function suonoPreso()  { if (audio) [660, 990].forEach((f, i) => nota(f, i * 0.09, 0.15, 'sine', 0.12)); }
function suonoErrore() { if (audio) [300, 220, 150].forEach((f, i) => nota(f, i * 0.15, 0.25, 'sawtooth', 0.1)); }
function fanfara()     { if (audio) [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.18, i === 3 ? 0.7 : 0.2, 'square', 0.08)); }
document.addEventListener('visibilitychange', () => {
  if (!audio) return;
  if (document.hidden) { audio.c.suspend(); if (musica) musica.pause(); }
  else { audio.c.resume(); if (musica) musica.play().catch(() => {}); }
});

// ---- Input ----
canvas.addEventListener('pointerdown', e => { dito = true; targetX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (dito || e.pointerType === 'mouse') targetX = e.clientX; });
canvas.addEventListener('pointerup', () => { dito = false; });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const tasti = {};
window.addEventListener('keydown', e => { tasti[e.key] = true; });
window.addEventListener('keyup', e => { tasti[e.key] = false; });

// ---- Logica ----
const dimItem = () => 16 * unita();
const terraY = () => H * 0.96;
const pizzaY = () => terraY() - (PIZZAIOLO_H - PIZZAIOLO_LINEA) * unita();   // linea su cui si prende
const pizzaR = () => 14 * unita();   // semilarghezza della base

// moltiplicatore della velocità di caduta (1 = velocità iniziale)
function fattore() {
  if (facile) return 1;                                   // velocità costante
  if (impossibile) return Math.exp(t * Math.LN2 / 6);   // raddoppia ogni 6 s, senza tetto
  return Math.min(2.4, 1 + t / 20);
}

function inizia() {
  partita = contaPartite() + 1;
  salvaPartite(partita);
  ordiniFatti = 0; primoOrdine = true;
  impossibile = partita <= PARTITE_IMPOSSIBILI;
  facile = !impossibile && contaPerse() >= PERSE_PER_AIUTO;
  pizza = pizzaPer(0);
  t = 0; items = []; presi = new Set(); prossimo = 0.4;
  px = targetX = W / 2;
  $('inizio').classList.add('nascosto');
  $('fine').classList.add('nascosto');
  o = 0; ultimoNum = 4;
  stato = 'ordine';
}

function nuovoOrdine() {
  ordiniFatti++;
  if (!impossibile && ordiniFatti >= ORDINI_PER_VINCERE) return vinto();
  pizza = pizzaPer(ordiniFatti);
  items = []; presi = new Set();
  o = 0; primoOrdine = false;
  stato = 'ordine';
  if (audio) [523, 784].forEach((f, i) => nota(f, i * 0.1, 0.2, 'square', 0.08));
}

function sparaItem() {
  // Cadono solo gli ingredienti giusti ancora mancanti per l'ordine in corso.
  const mancanti = pizza.ing.filter(k => !presi.has(k));
  const giusto = mancanti.length > 0 && Math.random() < (facile ? 0.85 : 0.55);   // facile: pochi disturbi
  const pool = giusto ? mancanti : SBAGLIATI;
  const k = pool[Math.floor(Math.random() * pool.length)];
  const s = dimItem();
  items.push({ k, giusto, x: s / 2 + Math.random() * (W - s), y: -s, prevY: -s });
}

function perso(motivo) {
  stato = 'fine';
  salvaPerse(contaPerse() + 1);
  suonoErrore();
  $('motivo').textContent = motivo;
  setTimeout(() => { if (stato === 'fine') $('fine').classList.remove('nascosto'); }, 500);
}
function vinto() {
  stato = 'fine';
  salvaPerse(0);
  fanfara();
  setTimeout(() => $('vittoria').classList.remove('nascosto'), 600);
}

function aggiornaOrdine(dt) {
  o += dt;
  if (o < tOrd()) return;
  if (!primoOrdine) { stato = 'gioco'; prossimo = 0.4; return; }
  const n = 3 - Math.floor((o - tOrd()) / T_CONTO);
  if (n < 1) { stato = 'gioco'; if (audio) nota(1047, 0, 0.3, 'square', 0.1); return; }
  if (n !== ultimoNum) { ultimoNum = n; if (audio) nota(660, 0, 0.15, 'square', 0.1); }
}

function aggiorna(dt) {
  t += dt;
  if (tasti.ArrowLeft) targetX -= W * 0.9 * dt;
  if (tasti.ArrowRight) targetX += W * 0.9 * dt;
  targetX = Math.max(0, Math.min(W, targetX));
  px += (targetX - px) * Math.min(1, dt * 25);

  const f = fattore();
  prossimo -= dt;
  if (prossimo <= 0) { sparaItem(); prossimo = Math.max(0.25, 0.9 / Math.sqrt(f)); }

  const v = H * 0.3 * f, py = pizzaY(), terra = terraY(), s = dimItem();
  for (const it of items) {
    it.prevY = it.y;
    it.y += v * dt;
    if (it.preso) continue;
    // preso: il fondo dell'item attraversa la linea della pizza, dentro la sua larghezza
    if (it.prevY + s / 2 <= py && it.y + s / 2 > py && Math.abs(it.x - px) < pizzaR() + s * 0.3) {
      it.preso = true;
      if (!it.giusto) return perso('Hai preso ' + ING[it.k].a + '.');
      presi.add(it.k); suonoPreso();
      if (pizza.ing.every(k => presi.has(k))) return nuovoOrdine();
    } else if (it.y > terra) {
      it.preso = true;
      if (it.giusto) return perso(ING[it.k].cad + ' ' + ING[it.k].a + '.');
    }
  }
  items = items.filter(it => !it.preso);
}

// ---- Disegno ----
function disegnaPizzaiolo() {
  const u = unita(), y = pizzaY();
  disegnaSprite(spriteGiocatore, px - PIZZAIOLO_W * u / 2, y - PIZZAIOLO_LINEA * u, PIZZAIOLO_W * u, PIZZAIOLO_H * u);
  // ingredienti già presi per l'ordine in corso, sopra la base
  {
    const s = 2 * 16;
    let i = 0;
    for (const k of presi) {
      disegnaSprite(sprites[k], px + (i - (presi.size - 1) / 2) * 18 - s / 2, y - s + 8, s, s);
      i++;
    }
  }
}

function disegnaHud() {
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.font = 'bold 22px "Courier New", monospace';
  ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.fillStyle = '#ffd34a';
  ctx.strokeText(pizza.nome.toUpperCase(), W / 2, 12); ctx.fillText(pizza.nome.toUpperCase(), W / 2, 12);
  ctx.font = 'bold 12px "Courier New", monospace'; ctx.lineWidth = 3; ctx.fillStyle = '#fff';
  const riga = 'PARTITA ' + partita + ' · ORDINE ' + (ordiniFatti + 1) + (impossibile ? '' : '/' + ORDINI_PER_VINCERE);
  ctx.strokeText(riga, W / 2, 38); ctx.fillText(riga, W / 2, 38);
  const n = pizza.ing.length, w = Math.min(W / n, 64), x0 = W / 2 - (n * w) / 2;
  pizza.ing.forEach((k, i) => {
    ctx.globalAlpha = presi.has(k) ? 0.35 : 1;
    disegnaIng(k, x0 + i * w + w / 2, 76, 32, ING[k].n);
    ctx.globalAlpha = 1;
  });
}

function disegnaOrdine() {
  ctx.fillStyle = 'rgba(20,10,5,.75)'; ctx.fillRect(0, H * 0.22, W, H * 0.4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#000';
  if (o < tOrd()) {
    ctx.font = 'bold 18px "Courier New", monospace'; ctx.fillStyle = '#fff';
    ctx.fillText('ORDINE ' + (ordiniFatti + 1) + (impossibile ? '' : ' DI ' + ORDINI_PER_VINCERE), W / 2, H * 0.27);
    const px2 = Math.min(44, W / (pizza.nome.length * 0.65));
    ctx.font = 'bold ' + px2 + 'px "Courier New", monospace'; ctx.fillStyle = '#ffd34a';
    ctx.strokeText(pizza.nome.toUpperCase(), W / 2, H * 0.33); ctx.fillText(pizza.nome.toUpperCase(), W / 2, H * 0.33);
    const col = Math.min(3, pizza.ing.length), w = Math.min(W / col, 110);
    pizza.ing.forEach((k, i) => {
      const r = Math.floor(i / col), c = i % col, n = Math.min(col, pizza.ing.length - r * col);
      const cx = W / 2 + (c - (n - 1) / 2) * w, cy = H * 0.43 + r * 85;
      disegnaIng(k, cx, cy, 48, ING[k].n);
    });
  } else {
    const n = 3 - Math.floor((o - tOrd()) / T_CONTO);
    const f = ((o - tOrd()) % T_CONTO) / T_CONTO;   // 0..1 dentro il numero
    ctx.font = 'bold ' + Math.round(150 - 50 * f) + 'px "Courier New", monospace';
    ctx.fillStyle = '#ffd34a';
    const txt = String(Math.max(1, n));
    ctx.strokeText(txt, W / 2, H * 0.42); ctx.fillText(txt, W / 2, H * 0.42);
  }
}

function disegna() {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sfondo, 0, 0, sfondo.width * unita(), sfondo.height * unita());
  const s = dimItem();
  for (const it of items) disegnaIng(it.k, it.x, it.y, s, ING[it.k].n);
  disegnaPizzaiolo();
  if (pizza) disegnaHud();
  if (stato === 'ordine') disegnaOrdine();
}

let ultimo = performance.now();
function ciclo(ora) {
  const dt = Math.min(0.05, (ora - ultimo) / 1000);
  ultimo = ora;
  if (stato === 'gioco' && !pausa) aggiorna(dt);
  else if (stato === 'ordine' && !pausa) aggiornaOrdine(dt);
  disegna();
  requestAnimationFrame(ciclo);
}
resize();
requestAnimationFrame(ciclo);

$('btnInizia').addEventListener('click', () => { avviaAudio(); inizia(); });
$('btnRiprova').addEventListener('click', () => { avviaAudio(); inizia(); });
