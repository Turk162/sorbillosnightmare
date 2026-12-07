'use strict';
/* Sprite pixel-art (stile 16 bit). Ingredienti: griglie 16x16; pizzaiolo e sfondo: rettangoli
 * su canvas a bassa risoluzione, ingranditi senza sfumature (imageSmoothingEnabled = false). */

const PAL = {
  K: '#1a0f0a', W: '#ffffff', w: '#c9c9d4', R: '#e0301f', r: '#8f1810',
  Y: '#ffd34a', y: '#c9962a', G: '#4fc03f', g: '#1f6b2a', O: '#f58a24', o: '#b85a14',
  B: '#9a6030', b: '#5a3418', S: '#f2c192', s: '#c98f5f', C: '#fff0c0',
  N: '#3b6fd4', n: '#1f3f8f', L: '#9ad1ff', P: '#f49aa8', p: '#c9566a', M: '#8a8a96', V: '#3a2a4a',
};

const GRIGLIE = {
  pomodoro: [
    '................', '.......gg.g.....', '......gGgGg.....', '.....gGGGGGg....',
    '....KKKGGGKKK...', '...KRRRRRRRRRK..', '..KRRWWRRRRRRRK.', '..KRRWRRRRRRRRK.',
    '..KRRRRRRRRRRrK.', '..KRRRRRRRRRRrK.', '..KRRRRRRRRRrrK.', '...KRRRRRRrrrK..',
    '....KrRRrrrrK...', '.....KKrrrKK....', '.......KKK......', '................'],
  mozzarella: [
    '................', '................', '.....KKKKKK.....', '....KWWWWWWK....',
    '...KWWWWWWWWK...', '..KWWWWWWWWWCK..', '..KWWwWWWWWWCK..', '..KWWWWWWWWWCK..',
    '..KWWWWWWWWCCK..', '..KWWWWWWWCCwK..', '..KCWWWWCCCwwK..', '...KCCCCCCwwK...',
    '....KwwwwwwK....', '.....KKKKKK.....', '................', '................'],
  basilico: [
    '................', '................', '.....KK....KK...', '....KGGK..KGGK..',
    '...KGGGGKKGGGGK.', '...KGgGGGGGGgGK.', '...KGGgGGGGgGGK.', '....KGGgGGgGGK..',
    '.....KGGgGgGK...', '......KGGgGK....', '.......KGgK.....', '.......KbK......',
    '.......KbK......', '................', '................', '................'],
  aglio: [
    '................', '.......K........', '......KwK.......', '......KWK.......',
    '.....KWWWK......', '....KWWWWWK.....', '...KWWwWWWWK....', '..KWWWwWWWWWK...',
    '..KWWWwWWWwWK...', '..KWWWwWWWwWK...', '..KWWWWwWWwWK...', '...KWWWWWWwK....',
    '....KKWWWKK.....', '......KKKK......', '................', '................'],
  origano: [
    '................', '.......G........', '....G..gG.......', '...GG..G..G.....',
    '....Gg.g.GG.....', '..G..gGg.G......', '.GG..gG.gG..G...', '..Gg.gG.G..GG...',
    '...gGgGgG.Gg....', '....gGgGgGg.....', '......gg........', '......gb........',
    '......b.........', '................', '................', '................'],
  prosciutto: [
    '................', '................', '....KKKKKKK.....', '...KPPPPPPPPK...',
    '..KPPPWWPPPPPK..', '.KPPPWWPPPPPPPK.', '.KPPPPPPPPpPPPK.', '.KPPPPPPPPpPPPK.',
    '.KPPPPPpPPPPPpK.', '.KPPPPPpPPPPppK.', '..KPPPPPPPPppK..', '...KppppppppK...',
    '....KKKKKKKK....', '................', '................', '................'],
  funghi: [
    '................', '................', '.....KKKKKK.....', '...KKBBBBBBKK...',
    '..KBBBCBBBBBBK..', '.KBBCCBBBBBCBBK.', '.KBBBBBBBBBBBbK.', '.KBBBBBBBBBBbbK.',
    '..KKKKKKKKKKKK..', '....KCCCCCsK....', '....KCCCCCsK....', '....KCCCCCsK....',
    '....KCCCCsKK....', '.....KKKKKK.....', '................', '................'],
  olive: [
    '................', '................', '................', '.....KKKKKK.....',
    '...KKVVVVVVKK...', '..KVVVVMMVVVVVK.', '..KVVVMMVVVVVVK.', '..KVVVVVKKVVVVK.',
    '..KVVVVVKKVVVVK.', '..KVVVVVVVVVVVK.', '..KVVVVVVVVVVVK.', '...KKVVVVVVKK...',
    '.....KKKKKK.....', '................', '................', '................'],
  carciofi: [
    '................', '.......KK.......', '......KGGK......', '.....KGGgGK.....',
    '....KGGgGGGK....', '...KGgGGGgGGK...', '..KGGgGGGGgGGK..', '..KGGGGgGGGgGK..',
    '..KGgGGGGgGGGK..', '...KGGGgGGGGgK..', '...KgGGGGgGGK...', '....KKGGGGgKK...',
    '......KKbKK.....', '.......KbK......', '........K.......', '................'],
  ananas: [
    '................', '.....G.G.G......', '....GGGGGGG.....', '.....GgGgG......',
    '.....KKKKK......', '....KYYoYYYK....', '...KYoYYYoYYK...', '...KYYoYoYYYK...',
    '...KYoYYYoYYK...', '...KYYYoYYYoK...', '...KYoYYoYYoK...', '...KYYoYYYoYK...',
    '....KyYoYYyK....', '.....KKyyKK.....', '................', '................'],
  pesce: [
    '................', '................', '................', '.........KKK....',
    '...KKKKKKNNNK...', '..KNNNNNNNNNnK..', '.KNNWKNNNNNNnnK.', '.KNNNNNNNNNNnnK.',
    '.KLLLLLLLNNNnK..', '..KLLLLLLNNnK...', '...KKKKKKKNK....', '.........KK.....',
    '................', '................', '................', '................'],
  ciliegie: [
    '................', '.........gGG....', '........gG......', '.......gG..G....',
    '......gG....G...', '.....gG......G..', '...KKKK..KKKK...', '..KRRRRK.KRRRRK.',
    '..KRWRRK.KRWRRK.', '..KRRRRK.KRRRRK.', '..KRRRrK.KRRRrK.', '...KKrKK..KKrKK.',
    '................', '................', '................', '................'],
  banana: [
    '................', '..........KK....', '.........KbK....', '........KYYK....',
    '.......KYYYK....', '......KYYYYK....', '.....KYYYYYK....', '....KYYYYYyK....',
    '...KYYYYYyyK....', '..KYYYYYyyK.....', '.KYYYYyyyK......', '.KYYyyyKK.......',
    '..KKKKK.........', '................', '................', '................'],
  fragola: [
    '................', '....G.GgG.G.....', '.....GGGGG......', '....KKGGGKK.....',
    '...KRRRRRRRK....', '..KRRyRRRRyRK...', '..KRRRRyRRRRK...', '..KRyRRRRRyRK...',
    '...KRRRyRRRK....', '...KRyRRRRrK....', '....KRRRyrK.....', '.....KRRrK......',
    '......KrK.......', '.......K........', '................', '................'],
  cioccolato: [
    '................', '................', '..KKKKKKKKKKKK..', '..KBBBKBBBKBBBK.',
    '..KBBbKBBbKBBbK.', '..KBBBKBBBKBBBK.', '..KKKKKKKKKKKK..', '..KBBBKBBBKBBBK.',
    '..KBBbKBBbKBBbK.', '..KBBBKBBBKBBBK.', '..KKKKKKKKKKKK..', '...KwWWWWWWWK...',
    '................', '................', '................', '................'],
  gamberi: [
    '................', '......KKKK......', '....KKOOOOK.....', '...KOOWOOOOK....',
    '...KOOOOOoK.....', '....KOOOoK......', '.....KOOoK......', '....KOOOoK......',
    '...KOOOooK..KK..', '..KOOOooK..KOK..', '..KOOooK..KOOK..', '...KOoKKKKOOK...',
    '....KKKKKKKK....', '................', '................', '................'],
};

// Griglia -> canvas 16x16 (poi ingrandito senza sfumature)
function spriteDaGriglia(righe) {
  const c = document.createElement('canvas');
  c.width = 16; c.height = 16;
  const g = c.getContext('2d');
  righe.forEach((riga, y) => {
    for (let x = 0; x < riga.length; x++) {
      const ch = riga[x];
      if (ch === '.') continue;
      g.fillStyle = PAL[ch];
      g.fillRect(x, y, 1, 1);
    }
  });
  return c;
}

// Pizzaiolo con la base sopra la testa. 30x38 "pixel": la base occupa le righe 0-5.
const PIZZAIOLO_W = 30, PIZZAIOLO_H = 38, PIZZAIOLO_LINEA = 3;   // riga della superficie su cui si prende
function spritePizzaiolo() {
  const c = document.createElement('canvas');
  c.width = PIZZAIOLO_W; c.height = PIZZAIOLO_H;
  const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const box = (x, y, w, h, col) => { R(x, y, w, h, PAL.K); R(x + 1, y + 1, w - 2, h - 2, col); };
  // braccia (dietro la base)
  box(5, 5, 4, 17, PAL.W); box(21, 5, 4, 17, PAL.W);
  R(6, 5, 2, 3, PAL.S); R(22, 5, 2, 3, PAL.S);
  // gambe e scarpe
  box(9, 31, 6, 6, PAL.N); box(15, 31, 6, 6, PAL.N);
  R(8, 36, 7, 2, PAL.K); R(15, 36, 7, 2, PAL.K);
  // corpo, grembiule, fazzoletto
  box(8, 19, 14, 14, PAL.W);
  R(10, 25, 10, 7, PAL.w); R(14, 20, 2, 4, PAL.w);
  R(11, 18, 8, 2, PAL.R); R(12, 20, 6, 1, PAL.r);
  R(13, 27, 1, 1, PAL.M); R(16, 27, 1, 1, PAL.M);
  // testa
  box(9, 7, 12, 12, PAL.S);
  R(10, 8, 10, 2, PAL.b);                       // capelli
  R(11, 12, 2, 2, PAL.K); R(17, 12, 2, 2, PAL.K);   // occhi
  R(11, 15, 8, 2, PAL.b);                       // baffi
  R(13, 17, 4, 1, PAL.r);                       // bocca
  // base della pizza (ellisse a gradini)
  const hw = [11, 13, 14, 14, 13, 11];
  hw.forEach((w, i) => {
    R(15 - w, i, 2 * w, 1, PAL.K);
    if (i > 0 && i < 5) R(16 - w, i, 2 * w - 2, 1, i === 1 ? PAL.C : PAL.Y);
    else R(17 - w, i, 2 * w - 4, 1, PAL.y);
  });
  R(5, 3, 20, 1, PAL.C);
  return c;
}

// Sfondo: muro di mattoni e pavimento a scacchi, a bassa risoluzione (1 pixel = u pixel reali)
function spriteSfondo(bw, bh, pavY) {
  const c = document.createElement('canvas');
  c.width = bw; c.height = bh;
  const g = c.getContext('2d');
  const toni = ['#7a3a22', '#6b3220', '#85432a'];
  g.fillStyle = '#2e1810'; g.fillRect(0, 0, bw, bh);
  for (let riga = 0, y = 0; y < pavY; riga++, y += 6) {
    const off = riga % 2 ? 7 : 0;
    for (let x = -off, i = 0; x < bw; x += 14, i++) {
      g.fillStyle = toni[(riga * 3 + i * 5) % 3];
      g.fillRect(x + 1, y + 1, 13, 5);
      g.fillStyle = 'rgba(255,255,255,.08)';
      g.fillRect(x + 1, y + 1, 13, 1);
    }
  }
  for (let y = pavY, r = 0; y < bh; y += 4, r++) {
    for (let x = 0, i = 0; x < bw; x += 8, i++) {
      g.fillStyle = (i + r) % 2 ? '#a3231a' : '#ecdcb4';
      g.fillRect(x, y, 8, Math.min(4, bh - y));
    }
  }
  g.fillStyle = PAL.K; g.fillRect(0, pavY - 1, bw, 1);
  return c;
}
