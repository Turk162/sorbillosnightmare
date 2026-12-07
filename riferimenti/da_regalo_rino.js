/* RIFERIMENTO, non fa parte del sito: da integrare in game.js e poi cancellare.
 * Frammenti copiati testualmente da /mnt/dev/regalo_rino/game.js (gioco MotoGP per Rino).
 * Dipendono da variabili di quel gioco (canvas, ctx, W, H, vel, caricaClip, ...): adattarli. */

// ---- Canvas responsive con devicePixelRatio ----
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  playerY = H * 0.8;
  hw = Math.min(W * 0.32, 180);                    // semilarghezza pista
  amp = Math.max(20, (W / 2 - hw - 12) / 1.5);     // ampiezza curve
  // Avviso landscape (solo telefoni: in orizzontale l'altezza è poca)
  const landscape = W > H && H < 500;
  document.getElementById('ruota').classList.toggle('nascosto', !landscape);
  pausa = landscape;
}
window.addEventListener('resize', resize);
resize();


// ---- Sprite pre-renderizzati su canvas offscreen ----
function nuovoSprite(w, h, disegna) {
  const c = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = w * dpr; c.height = h * dpr;
  const g = c.getContext('2d');
  g.scale(dpr, dpr);
  disegna(g);
  return c;
}

let audio = null;
let silenzio = null;   // elemento <audio> che tiene la sessione iOS in "playback"

// Su iPhone il solo Web Audio finisce nella categoria "ambient", che il tasto fisico
// Suoneria/Silenzioso zittisce: senza cuffie non si sentirebbe niente. Un elemento
// <audio> in riproduzione promuove la sessione a "playback", che il tasto non tocca.
// WAV mono, 8 kHz, 8 bit, un quarto di secondo di silenzio, in loop.
const SILENZIO_WAV = 'data:audio/wav;base64,UklGRvQHAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YdAHAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
function sbloccaAudioIOS() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';   // Safari 17+
  } catch (e) {}
  try {
    if (!silenzio) {
      silenzio = new Audio(SILENZIO_WAV);
      silenzio.loop = true;
      silenzio.volume = 0.01;   // non 'muted': un elemento muto non cambia la categoria
    }
    const p = silenzio.play();
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}

function avviaAudio() {
  try {
    sbloccaAudioIOS();
    const AC = window.AudioContext || window.webkitAudioContext;
    const c = new AC();
    const r = c.resume();       // Safari a volte consegna il contesto sospeso
    if (r && r.catch) r.catch(() => {});
    const osc = c.createOscillator();
    const gain = c.createGain();
    const filtro = c.createBiquadFilter();
    osc.type = 'sawtooth'; osc.frequency.value = 50;
    filtro.type = 'lowpass'; filtro.frequency.value = 400;
    gain.gain.value = 0;
    osc.connect(filtro).connect(gain).connect(c.destination);
    osc.start();
    audio = { c, osc, gain };
    caricaClip();
  } catch (e) { audio = null; }
}

function suonoBeep(freq, dur) {
  if (!audio) return;
  const o = audio.c.createOscillator();
  const g = audio.c.createGain();
  o.type = 'square'; o.frequency.value = freq;
  o.connect(g).connect(audio.c.destination);
  const t = audio.c.currentTime;
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.start(t); o.stop(t + dur + 0.05);
}
function suonoPickup() {
  if (!audio) return;
  [660, 990].forEach((f, i) => {
    const o = audio.c.createOscillator();
    const g = audio.c.createGain();
    o.type = 'sine'; o.frequency.value = f;
    o.connect(g).connect(audio.c.destination);
    const t = audio.c.currentTime + i * 0.09;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.start(t); o.stop(t + 0.2);
  });
}
function fanfara() {
  if (!audio) return;
  [523, 659, 784, 1047].forEach((f, i) => {
    const o = audio.c.createOscillator();
    const g = audio.c.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.value = 0;
    o.connect(g).connect(audio.c.destination);
    const t = audio.c.currentTime + i * 0.18;
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (i === 3 ? 0.7 : 0.2));
    o.start(t); o.stop(t + 0.8);
  });
}
document.addEventListener('visibilitychange', () => {
  if (!audio) return;
  if (document.hidden) audio.c.suspend(); else audio.c.resume();
});

// ---- Input: Pointer Events (touch + mouse unificati) ----
let dito = false;
canvas.addEventListener('pointerdown', e => {
  dito = true; targetX = e.clientX;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => { if (dito) targetX = e.clientX; });
canvas.addEventListener('pointerup', () => { dito = false; });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// Fallback tastiera per test desktop
const tasti = {};
window.addEventListener('keydown', e => { tasti[e.key] = true; });
window.addEventListener('keyup', e => { tasti[e.key] = false; });
