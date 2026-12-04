// Pixel Zone · Histórias — "Mãe, joga comigo" (ficção). 1080×1920, ~78 s. Script: the client's PDF (história 8).
import { W, H, clamp, lerp, seg, eOut, eIO, spring, mixc, rr, lin, rad, texture, sitBack, standSide, standBack, sitSide, pad, heart } from './draw.js';
const cv = document.getElementById('ov'); let g = cv.getContext('2d');
export const DUR = 78.0;
const CYAN = '#00e5ff', MAG = '#ff00c8';
const INES8 = { top: '#f2c230', hair: '#5a3a26', style: 'pony', pants: '#c9a57c' };
const INES15 = { top: '#8a5ad8', hair: '#4a3022', style: 'short', headphones: true, pants: '#3a3f58' };
const INES26 = { top: '#ff7b63', hair: '#7a4a2e', style: 'long', pants: '#3a4258' };
const MAE = { top: '#9a3e2c', hair: '#15100f', style: 'long', pants: '#2c3042' };
const MAE_N = { ...MAE, style: 'bun', top: '#8f4433' };
// —— voices / subtitles ——
export const VO = [
  { id: 'i1', t: .25, who: 'Inês', col: CYAN, sub: 'Mãe, joga só uma vez comigo!' },
  { id: 'm1', t: 2.3, who: 'Mãe', col: '#ff8fb0', sub: 'Ai, filha, eu não percebo nada disso.' },
  { id: 'n1', t: 5.6, sub: 'A resposta era sempre a mesma.' },
  { id: 'n2', t: 8.8, sub: 'A Inês jogava sozinha, com o segundo comando ao lado.' },
  { id: 'n3', t: 12.3, sub: 'Ninguém lhe pegava.' },
  { id: 'n4', t: 17.3, sub: 'Com os anos, a Inês deixou de perguntar.' },
  { id: 'n5', t: 19.9, sub: 'Passou a jogar com auscultadores, de porta fechada.' },
  { id: 'n6', t: 23.1, sub: 'A mãe passava à porta, e não batia.' },
  { id: 'n7', t: 28.5, sub: 'Até que, numa noite, com a casa a dormir, a mãe ligou a consola.' },
  { id: 'n8', t: 33.0, sub: 'E perdeu. Muitas vezes.' },
  { id: 'n9', t: 36.2, sub: 'Tinha um caderno com os botões todos apontados.' },
  { id: 'n10', t: 42.6, sub: 'Num sábado, a Inês recebeu uma mensagem.' },
  { id: 'm2', t: 47.4, who: 'Mãe', col: '#ff8fb0', sub: 'Reservei uma hora. Desta vez, és tu que jogas comigo.' },
  { id: 'n11', t: 53.6, sub: 'A mãe não ganhou nenhuma partida.' },
  { id: 'n12', t: 55.7, sub: 'Mas também não largou o comando.' },
  { id: 'i2', t: 58.0, who: 'Inês', col: CYAN, sub: 'Mãe, desde quando é que tu jogas?' },
  { id: 'm3', t: 60.5, who: 'Mãe', col: '#ff8fb0', sub: 'Desde que deixaste de me pedir.' },
  { id: 'n13', t: 66.0, moral: true, sub: 'Às vezes, quem diz que não sabe jogar, só estava à espera do convite.' },
  { id: 'n14', t: 72.6, end: true, sub: 'Sai do sofá. O jogo é aqui.' },
];
let MORAL = [['Às', 0], ['vezes,', .22], ['quem', .64], ['diz', 1.04], ['que', 1.26], ['não', 1.38], ['sabe', 1.52], ['jogar,', 1.74], ['só', 2.24], ['estava', 2.62], ['à', 2.92], ['espera', 3.02], ['do', 3.28], ['convite.', 3.4]];
export const SHOTS = [
  ['s1', 0, 5.3], ['s2a', 5.3, 6.33], ['s2b', 6.33, 7.36], ['s2c', 7.36, 8.4], ['s3', 8.4, 15.0], ['w19', 15.0, 17.0], ['s5', 17.0, 22.8], ['s6', 22.8, 26.0],
  ['s7', 26.0, 28.0], ['s8', 28.0, 33.0], ['s9', 33.0, 35.8], ['s10', 35.8, 40.6], ['w26', 40.6, 42.2], ['s12', 42.2, 46.2], ['s13', 46.2, 52.8], ['s14', 52.8, 64.0],
  ['s15', 64.0, 65.6], ['s16', 65.6, 72.2], ['s17', 72.2, DUR],
].map(([id, a, b]) => ({ id, a, b }));
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
let LOGO, DURS = {};
// —— camera ——
function cam(z, fx, fy, f) { g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-fx, -fy); f(); g.restore(); }

// ——————————————————— the living room (day / dusk / night) ———————————————————
const TOD = {
  day: { wall: ['#e2c29c', '#c99d73'], floor: ['#b07c52', '#8a5c3a'], sky: ['#9fd0f0', '#e8f4fb'], light: 'rgba(255,236,200,.0)', night: 0 },
  dusk: { wall: ['#e6a77c', '#b77552'], floor: ['#a0623e', '#7a4628'], sky: ['#ff9a62', '#ffd2a0'], light: 'rgba(255,150,90,.12)', night: 0 },
  night: { wall: ['#2c3456', '#1a2140'], floor: ['#2a2a44', '#1a1a2e'], sky: ['#0b1230', '#1a2450'], light: 'rgba(0,0,0,0)', night: 1 },
};
function livingRoom(t, tod, o = {}) {
  const P = TOD[tod];
  g.fillStyle = lin(g, 0, 0, 0, 1180, [[0, P.wall[0]], [1, P.wall[1]]]); g.fillRect(0, 0, W, 1180); texture(g, 0, 0, W, 1180, .08);
  // window with the sky (right) and a frame (left)
  g.fillStyle = '#6a4a34'; rr(g, 786, 270, 236, 350, 10); g.fill(); g.fillStyle = lin(g, 0, 290, 0, 600, [[0, P.sky[0]], [1, P.sky[1]]]); g.fillRect(804, 288, 200, 314);
  if (tod === 'night') { g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(950, 350, 18, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(810 + (i * 53) % 190, 300 + (i * 37) % 120, 3, 3); } }
  if (tod === 'dusk') { g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(900, 560, 34, 0, 7); g.fill(); }
  g.fillStyle = '#6a4a34'; g.fillRect(900, 288, 8, 314); g.fillRect(804, 440, 200, 8);
  g.fillStyle = '#3e2c22'; rr(g, 120, 380, 210, 160, 6); g.fill(); g.fillStyle = lin(g, 0, 392, 0, 528, [[0, '#ffb27a'], [1, '#e0704a']]); g.fillRect(132, 392, 186, 136);
  g.fillStyle = '#7a3a2a'; g.beginPath(); g.moveTo(132, 528); g.lineTo(200, 460); g.lineTo(250, 500); g.lineTo(290, 470); g.lineTo(318, 528); g.fill();
  // door (left) — open, a warmer corridor behind
  g.fillStyle = '#5a3e2c'; g.fillRect(0, 560, 250, 620); g.fillStyle = tod === 'night' ? '#141a30' : '#f6dcb6'; g.fillRect(14, 574, 222, 606);
  g.fillStyle = '#7a5640'; g.beginPath(); g.moveTo(236, 574); g.lineTo(300, 600); g.lineTo(300, 1150); g.lineTo(236, 1180); g.fill();
  // floor + rug
  g.fillStyle = lin(g, 0, 1180, 0, H, [[0, P.floor[0]], [1, P.floor[1]]]); g.fillRect(0, 1180, W, H - 1180);
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(540 + i * 70, 1180); g.lineTo(540 + i * 190, H); g.stroke(); }
  g.fillStyle = mixc('#3e4a6c', P.wall[1], P.night ? .1 : 0); g.beginPath(); g.moveTo(170, 1300); g.lineTo(910, 1300); g.lineTo(1050, 1820); g.lineTo(30, 1820); g.fill();
  g.strokeStyle = '#c9cfe0'; g.lineWidth = 10; g.beginPath(); g.moveTo(200, 1320); g.lineTo(880, 1320); g.lineTo(1005, 1790); g.lineTo(75, 1790); g.closePath(); g.stroke();
  texture(g, 0, 1180, W, H - 1180, .06);
  g.fillStyle = mixc('#e9dcc8', P.wall[1], .2); g.fillRect(0, 1168, W, 16);
  // TV cabinet, console, TV
  g.fillStyle = lin(g, 0, 980, 0, 1180, [[0, '#6a4630'], [1, '#4a2f20']]); rr(g, 290, 990, 500, 190, 10); g.fill();
  g.fillStyle = '#e8e6ea'; rr(g, 610, 950, 120, 40, 6); g.fill(); g.fillStyle = '#3ac8ff'; g.fillRect(620, 966, 10, 4);
  g.fillStyle = '#121218'; rr(g, 300, 590, 480, 330, 14); g.fill(); g.fillRect(520, 920, 40, 70);
  screen(t, 314, 604, 452, 302, o.screen || (P.night && !o.tvOn ? 'off' : 'game'), o);
  // the second controller and its cable
  const cx = 770, cy = 1620;
  if (!o.noPad) { g.strokeStyle = '#151518'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 40, cy - 30); g.bezierCurveTo(820, 1300, 760, 1120, 690, 990); g.stroke(); pad(g, cx + (o.padDX || 0), cy + (o.padDY || 0), .95, { glow: o.glow || 0, rot: -.12 }); }
  // the first controller's cable to the player
  if (o.player) { g.strokeStyle = '#151518'; g.lineWidth = 6; g.beginPath(); g.moveTo(540, 1470); g.bezierCurveTo(560, 1300, 640, 1100, 660, 990); g.stroke(); }
  if (o.player) o.player();
  if (o.mom) o.mom();
  // light: daylight wash / dusk glow / night blue + the TV glow
  if (P.light !== 'rgba(0,0,0,0)') { g.fillStyle = P.light; g.fillRect(0, 0, W, H); }
  if (P.night) { g.fillStyle = 'rgba(8,14,40,.42)'; g.fillRect(0, 0, W, H); if (o.tvOn || o.screen === 'game') { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 540, 760, 50, 900, [[0, 'rgba(90,150,255,.28)'], [1, 'rgba(90,150,255,0)']]); g.fillRect(0, 0, W, H); g.restore(); } }
}
// what the TV shows: a generic platform game, or off, or the defeat screen
function screen(t, x, y, w, h, mode, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (mode === 'off') { g.fillStyle = '#05060a'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 20, y + 10, w * .4, 8); }
  else if (mode === 'game' || mode === 'lose') {
    g.fillStyle = lin(g, 0, y, 0, y + h, [[0, '#5aa8ff'], [1, '#bfe6ff']]); g.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x + ((i * 140 + t * 30) % (w + 100)) - 50, y + 40 + i * 18, 40, 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#4aa05a'; g.fillRect(x, y + h * .78, w, h * .22); g.fillStyle = '#7a4a2a'; for (let i = 0; i < 6; i++) g.fillRect(x + ((i * 90 - t * 60) % (w + 90) + w + 90) % (w + 90) - 45, y + h * .6, 50, 20);
    const px = x + w * .35 + Math.sin(t * 3) * 30; g.fillStyle = '#ff4a5a'; g.fillRect(px, y + h * .64, 22, 30); g.fillStyle = '#ffe0c0'; g.fillRect(px + 4, y + h * .6, 14, 12);
    if (mode === 'lose') { g.fillStyle = 'rgba(10,4,20,.78)'; g.fillRect(x, y, w, h); }
  }
  g.restore();
}
// ——————————————————— other places ———————————————————
function teenRoom(t, lt, door) {
  const d = lt * 22;   // parallax drift
  g.save(); g.translate(-d * .3, 0); g.fillStyle = lin(g, 0, 0, 0, 1300, [[0, '#3e3858'], [1, '#2a2640']]); g.fillRect(-60, 0, W + 120, 1300); texture(g, -60, 0, W + 120, 1300, .07);
  [[90, 330, 170, 240, '#ff5aa0'], [300, 300, 150, 200, '#5ad8ff'], [820, 360, 180, 140, '#ffd24a']].forEach(([x, y, w, h, c]) => { g.fillStyle = '#1a1626'; g.fillRect(x - 8, y - 8, w + 16, h + 16); g.fillStyle = lin(g, x, y, x + w, y + h, [[0, c], [1, mixc(c, '#000000', .5)]]); g.fillRect(x, y, w, h); });
  g.fillStyle = '#2e2a44'; g.fillRect(-60, 1300, W + 120, 620); g.restore();
  g.save(); g.translate(-d * .6, 0);
  g.fillStyle = '#5a4030'; g.fillRect(250, 1060, 620, 40); g.fillRect(270, 1100, 30, 400); g.fillRect(820, 1100, 30, 400);
  g.fillStyle = '#121218'; rr(g, 380, 720, 360, 250, 12); g.fill(); g.fillRect(545, 970, 30, 90);
  screen(t, 394, 734, 332, 222, 'game');
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 560, 850, 30, 600, [[0, 'rgba(140,110,255,.35)'], [1, 'rgba(140,110,255,0)']]); g.fillRect(0, 300, W, 1300); g.restore();
  g.fillStyle = '#1c1a26'; rr(g, 430, 1120, 280, 70, 20); g.fill();
  sitBack(g, 570, 1480, .82, INES15, { t, noShadow: true });
  g.fillStyle = '#1c1a26'; rr(g, 460, 1300, 220, 200, 30); g.fill(); g.fillStyle = '#26232f'; g.fillRect(556, 1500, 28, 200);
  g.restore();
  // the door closes in front of us (foreground layer, 1.0×)
  if (door > 0) { const w = W * eIO(door); g.fillStyle = lin(g, 0, 0, w, 0, [[0, '#3a2a20'], [1, '#5a4030']]); g.fillRect(-20, 0, w + 20, H); g.fillStyle = '#c8b090'; g.beginPath(); g.arc(w - 60, 1000, 18, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(w - 6, 0, 6, H); }
}
function corridor(t, lt, raise) {
  const d = lt * 26;
  g.save(); g.translate(-d * .3, 0);
  g.fillStyle = lin(g, 0, 0, 0, 1500, [[0, '#2a2f48'], [1, '#1a1e32']]); g.fillRect(-60, 0, W + 160, 1500); texture(g, -60, 0, W + 160, 1500, .07);
  g.fillStyle = '#4a3428'; g.fillRect(300, 380, 480, 1120); g.fillStyle = lin(g, 320, 0, 760, 0, [[0, '#6a4a34'], [1, '#553a28']]); g.fillRect(320, 400, 440, 1100);
  g.fillStyle = '#c8b090'; g.beginPath(); g.arc(720, 980, 16, 0, 7); g.fill();
  // the name on the door
  g.save(); g.translate(540, 620); g.rotate(-.04); g.fillStyle = '#f4ecdc'; rr(g, -120, -50, 240, 100, 16); g.fill(); g.fillStyle = '#8a5ad8'; g.font = '800 64px Outfit'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('INÊS', 0, 4);
  g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(-150, -40, 14, 0, 7); g.fill(); g.fillStyle = '#5ad8ff'; g.beginPath(); g.arc(150, 40, 10, 0, 7); g.fill(); g.restore();
  // the light under the door
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(170,140,255,.9)'; g.fillRect(320, 1492, 440, 8); g.fillStyle = rad(g, 540, 1500, 10, 420, [[0, 'rgba(160,130,255,.4)'], [1, 'rgba(160,130,255,0)']]); g.fillRect(100, 1300, 880, 400); g.restore();
  // clock on the wall
  g.fillStyle = '#eee8dc'; g.beginPath(); g.arc(920, 520, 70, 0, 7); g.fill(); g.strokeStyle = '#2a2a33'; g.lineWidth = 8; g.stroke();
  const sa = Math.floor(t) * Math.PI / 30; g.strokeStyle = '#2a2a33'; g.lineWidth = 6; g.beginPath(); g.moveTo(920, 520); g.lineTo(920 + Math.sin(-.6) * 40, 520 - Math.cos(-.6) * 40); g.stroke(); g.beginPath(); g.moveTo(920, 520); g.lineTo(920 + Math.sin(2.1) * 52, 520 - Math.cos(2.1) * 52); g.stroke();
  g.strokeStyle = '#e0403a'; g.lineWidth = 3; g.beginPath(); g.moveTo(920, 520); g.lineTo(920 + Math.sin(sa) * 58, 520 - Math.cos(sa) * 58); g.stroke();
  g.fillStyle = '#22243a'; g.fillRect(-60, 1500, W + 160, 420); g.restore();
  g.save(); g.translate(-d * .6, 0); standBack(g, 560, 1820, .95, MAE_N, { raise, t }); g.restore();
  // foreground wall edges (1.0×)
  g.save(); g.translate(-d, 0); g.fillStyle = 'rgba(8,10,20,.9)'; g.fillRect(-40, 0, 120, H); g.fillRect(1010, 0, 160, H); g.restore();
  g.fillStyle = 'rgba(10,16,40,.35)'; g.fillRect(0, 0, W, H);
}
function notebook(t, lt) {
  g.fillStyle = '#3a2a22'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(540, 980); g.rotate(-.06 + lt * .004);
  g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, -400, -620, 820, 1260, 18); g.fill();
  g.fillStyle = '#f6f0e0'; rr(g, -420, -640, 820, 1260, 18); g.fill(); texture(g, -420, -640, 820, 1260, .08);
  g.strokeStyle = 'rgba(80,120,200,.35)'; g.lineWidth = 3; for (let y = -520; y < 600; y += 110) { g.beginPath(); g.moveTo(-400, y); g.lineTo(380, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,80,80,.45)'; g.beginPath(); g.moveTo(-300, -640); g.lineTo(-300, 620); g.stroke();
  const LINES = [['✕ = saltar', 0.3], ['□ = correr', 1.2], ['morri na ponte ×12', 2.1], ['NÃO DESISTIR', 3.2]];
  let pen = null;
  LINES.forEach(([txt, t0], i) => { const k = clamp((lt - t0) / .8); if (k <= 0) return; const y = -420 + i * 220;
    g.font = (i === 3 ? '700 112px' : '700 96px') + ' Caveat'; g.fillStyle = i === 3 ? '#c0203a' : '#23305a'; g.textBaseline = 'alphabetic';
    const w = g.measureText(txt).width; g.save(); g.beginPath(); g.rect(-260, y - 120, w * eOut(k) + 4, 160); g.clip(); g.fillText(txt, -260, y); g.restore();
    if (i === 3 && k >= 1) { const u = clamp((lt - t0 - .8) / .4); g.strokeStyle = '#c0203a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-260, y + 20); g.lineTo(-260 + w * u, y + 14); g.stroke(); }
    if (k < 1) pen = [-260 + w * eOut(k), y - 20]; });
  if (pen) { g.save(); g.translate(pen[0], pen[1]); g.rotate(.7); g.fillStyle = '#f2c230'; g.fillRect(-14, -330, 28, 300); g.fillStyle = '#e8c89a'; g.beginPath(); g.moveTo(-14, -30); g.lineTo(14, -30); g.lineTo(0, 0); g.fill(); g.fillStyle = '#ff8fb0'; g.fillRect(-14, -360, 28, 32); g.restore(); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 760, 300, 50, 900, [[0, 'rgba(255,200,120,.22)'], [1, 'rgba(255,200,120,0)']]); g.fillRect(0, 0, W, H); g.restore();
}
function adultRoom(t, lt, glow) {
  const d = lt * 26;
  g.save(); g.translate(-d * .3, 0); g.fillStyle = lin(g, 0, 0, 0, 1250, [[0, '#efe2cf'], [1, '#d8c3a6']]); g.fillRect(-60, 0, W + 140, 1250); texture(g, -60, 0, W + 140, 1250, .07);
  g.fillStyle = '#ffffff'; rr(g, 640, 260, 300, 420, 10); g.fill(); g.fillStyle = lin(g, 0, 280, 0, 660, [[0, '#a8d6f2'], [1, '#e6f4fb']]); g.fillRect(660, 280, 260, 380);
  g.fillStyle = '#3a2e28'; g.fillRect(160, 360, 220, 160); g.fillStyle = lin(g, 0, 372, 0, 508, [[0, '#9ad0b0'], [1, '#4a8a6a']]); g.fillRect(172, 372, 196, 136);
  g.fillStyle = '#b89a74'; g.fillRect(-60, 1250, W + 140, 680); g.restore();
  g.save(); g.translate(-d * .6, 0);
  g.fillStyle = lin(g, 0, 1000, 0, 1500, [[0, '#7a8ba0'], [1, '#56657a']]); rr(g, 120, 1040, 860, 460, 60); g.fill(); g.fillStyle = '#8a9bb0'; rr(g, 140, 1260, 820, 140, 40); g.fill();
  g.fillStyle = '#4a7a5a'; for (let i = 0; i < 7; i++) { g.save(); g.translate(950, 1100); g.rotate(-1.2 + i * .4); g.beginPath(); g.ellipse(0, -150, 40, 150, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#c87a4a'; rr(g, 900, 1080, 100, 120, 10); g.fill();
  sitSide(g, 420, 1640, .9, INES26, { phone: true, glow, look: .6 });
  g.restore();
  if (glow > .5) { const k = seg(t, 43.3, 43.6); g.save(); g.globalAlpha = k; g.translate(600, 830 - 20 * (1 - k)); g.fillStyle = 'rgba(20,18,30,.92)'; rr(g, -40, -50, 380, 100, 26); g.fill(); g.fillStyle = MAG; g.beginPath(); g.arc(10, 0, 26, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '700 34px Outfit'; g.textBaseline = 'middle'; g.fillText('Mãe', 54, -12); g.fillStyle = '#c8c0dc'; g.font = '500 26px Outfit'; g.fillText('Nova mensagem', 54, 22); g.restore(); }
}
function phoneUI(t, lt) {
  g.fillStyle = '#0b0912'; g.fillRect(0, 0, W, H);
  const k = eOut(seg(lt, 0, .45)), s = lerp(.55, 1, k);
  g.save(); g.translate(540, 835); g.scale(s * .74, s * .74); g.translate(-540, -980);
  g.fillStyle = '#1a1622'; rr(g, 60, 130, 960, 1700, 70); g.fill(); g.fillStyle = '#100d18'; rr(g, 84, 154, 912, 1652, 52); g.fill();
  g.fillStyle = '#1c1828'; g.fillRect(84, 200, 912, 150); g.fillStyle = MAG; g.beginPath(); g.arc(190, 275, 44, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 44px Outfit'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 190, 278);
  g.textAlign = 'left'; g.font = '700 46px Outfit'; g.fillText('Mãe', 260, 258); g.fillStyle = '#9a90b8'; g.font = '500 30px Outfit'; g.fillText(lt < 1.2 ? 'online' : lt < 2.2 ? 'a escrever…' : 'online', 260, 300);
  const bub = (y, txt, me, a = 1, w = 600) => { g.save(); g.globalAlpha = a; g.font = '500 38px Outfit'; const lines = wrap(txt, w - 60); const h = 40 + lines.length * 50; const x = me ? 940 - w : 140;
    g.fillStyle = me ? '#3a2e58' : '#262236'; rr(g, x, y, w, h, 30); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'top'; lines.forEach((L, i) => g.fillText(L, x + 30, y + 22 + i * 50)); g.restore(); return y + h + 24; };
  let y = 400; g.fillStyle = '#6a6286'; g.font = '600 28px JetBrains Mono'; g.textAlign = 'center'; g.fillText('MAR 2026', 540, y); g.textAlign = 'left'; y += 50;
  y = bub(y, 'Chegaste bem?', false, .55, 360); y = bub(y, 'sim mãe', true, .55, 280);
  g.fillStyle = '#6a6286'; g.font = '600 28px JetBrains Mono'; g.textAlign = 'center'; g.fillText('HOJE', 540, y + 10); g.textAlign = 'left'; y += 70;
  // the booking card
  const ck = eOut(seg(lt, .5, .9)); g.save(); g.globalAlpha = ck; g.translate(0, (1 - ck) * 40);
  g.fillStyle = '#16122a'; rr(g, 140, y, 640, 330, 30); g.fill(); g.strokeStyle = CYAN; g.lineWidth = 3; g.stroke();
  if (LOGO) { g.save(); g.beginPath(); g.arc(215, y + 75, 44, 0, 7); g.clip(); g.drawImage(LOGO, 170, y + 30, 90, 90); g.restore(); }
  g.fillStyle = CYAN; g.font = '700 26px JetBrains Mono'; g.fillText('RESERVA CONFIRMADA', 280, y + 62); g.fillStyle = '#fff'; g.font = '700 42px Outfit'; g.fillText('Pixel Zone', 280, y + 104);
  g.fillStyle = '#d8d0f0'; g.font = '600 34px Outfit'; g.fillText('PS5 · Estação 1', 170, y + 190); g.fillText('Sábado · 15:00', 170, y + 240);
  g.fillStyle = MAG; g.font = '600 26px JetBrains Mono'; g.fillText('pixelzone.pt', 170, y + 292); g.restore(); y += 360;
  if (lt > 1.2 && lt < 2.2) { g.fillStyle = '#262236'; rr(g, 140, y, 150, 80, 30); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${.4 + .6 * (Math.floor(lt * 6 + i) % 3 === 0)})`; g.beginPath(); g.arc(180 + i * 34, y + 40, 9, 0, 7); g.fill(); } }
  if (lt >= 2.2) bub(y, 'Reservei uma hora. Desta vez, és tu que jogas comigo.', false, eOut(seg(lt, 2.2, 2.5)), 700);
  g.restore();
}
function wrap(text, maxW) { const ws = text.split(' '), L = []; let c = ''; for (const w of ws) { const n = c ? c + ' ' + w : w; if (g.measureText(n).width > maxW && c) { L.push(c); c = w; } else c = n; } if (c) L.push(c); return L; }
// —— the Pixel Zone (illustrated, after the real room: cloud ceiling, pink LED, two TVs, red/blue bags) ——
function pixelZone(t, o = {}) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#120e22'], [1, '#07060e']]); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = (i * 97) % 1180 - 50, y = 60 + (i * 53) % 260; g.fillStyle = ['#cfe8ff', '#9ad6ff', '#e8f4ff', '#7ab8ff'][i % 4]; g.globalAlpha = .9; g.beginPath(); g.ellipse(x, y, 90, 60, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.save(); g.shadowColor = MAG; g.shadowBlur = 40; g.fillStyle = MAG; g.fillRect(0, 360, W, 10); g.restore();
  for (const [x, sc] of [[60, 0], [580, 1]]) { g.fillStyle = '#0c0c12'; rr(g, x, 520, 440, 270, 10); g.fill();
    g.save(); g.beginPath(); g.rect(x + 12, 532, 416, 246); g.clip(); g.fillStyle = sc ? '#1a6a3a' : '#2a1a5a'; g.fillRect(x + 12, 532, 416, 246);
    if (sc) { g.fillStyle = '#2a8a4a'; for (let i = 0; i < 416; i += 52) g.fillRect(x + 12 + i, 532, 26, 246); g.fillStyle = '#fff'; g.fillRect(x + 218, 532, 4, 246); g.beginPath(); g.arc(x + 220 + Math.sin(t * 2) * 140, 650 + Math.sin(t * 3.1) * 60, 8, 0, 7); g.fill(); }
    else { for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff4a8a', '#4ae0ff', '#ffd24a'][i % 3]; g.fillRect(x + 40 + i * 64, 700 - ((t * 80 + i * 40) % 140), 30, 30); } }
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x + 220, 650, 20, 420, [[0, sc ? 'rgba(80,255,150,.22)' : 'rgba(170,90,255,.22)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - 200, 300, 840, 800); g.restore(); }
  if (o.score) { const s = o.score; g.fillStyle = 'rgba(8,6,16,.85)'; rr(g, 620, 610, 360, 64, 14); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px JetBrains Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`MÃE ${s[0]} × INÊS ${s[1]}`, 800, 644); g.textAlign = 'left'; }
  g.fillStyle = '#1a1626'; g.fillRect(0, 1180, W, H - 1180); g.fillStyle = '#0e0c16'; g.beginPath(); g.moveTo(0, 1180); g.lineTo(W, 1180); g.lineTo(W, 1260); g.lineTo(0, 1260); g.fill();
  const bag = (x, y, c) => { g.fillStyle = rad(g, x - 60, y - 60, 10, 260, [[0, mixc(c, '#ffffff', .25)], [1, mixc(c, '#000000', .45)]]); g.beginPath(); g.ellipse(x, y, 230, 120, 0, 0, 7); g.fill(); };
  bag(330, 1640, '#d82a2a'); bag(760, 1640, '#2a4ad8'); bag(120, 1500, '#2a4ad8');
  if (o.people) { sitBack(g, 330, 1600, .95, MAE, { t, turn: o.momTurn || 0, noShadow: true }); sitBack(g, 760, 1600, .95, INES26, { t: t + 1, turn: -(o.inesTurn || 0), noShadow: true }); }
  g.fillStyle = 'rgba(255,0,200,.06)'; g.fillRect(0, 0, W, H);
}
// —— year wipe: a coloured panel sweeps across (motion blur), the year rises from behind a line ——
function yearWipe(t, lt, col, year, prev, next) {
  const inK = eIO(seg(lt, 0, .45)), outK = eIO(seg(lt, 1.6, 2.0));
  if (outK > 0) next(); else prev();
  const x0 = lerp(-W, 0, inK) + lerp(0, W, outK), v = (seg(lt, 0, .45) > 0 && inK < 1) || (outK > 0 && outK < 1) ? 1 : 0;
  for (let i = v ? 6 : 0; i >= 0; i--) { g.globalAlpha = i ? .12 : 1; g.fillStyle = col; g.fillRect(x0 - i * 26, 0, W, H); } g.globalAlpha = 1;
  const k = eOut(seg(lt, .4, 1.0)), y = 1000;
  g.save(); g.beginPath(); g.rect(x0, y - 300, W, 300); g.clip(); g.fillStyle = '#ffffff'; g.font = 'italic 800 300px "Barlow Condensed"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(year, x0 + W / 2, y + (1 - k) * 300); g.restore();
  g.fillStyle = '#ffffff'; g.fillRect(x0 + W / 2 - 160 * k, y + 20, 320 * k, 8);
}
// ——————————————————— overlays ———————————————————
const TX = []; const push = (id, text, x0, y0, x1, y1) => TX.push({ id, text, x0, y0, x1, y1 });
function stamp(t, s) {
  const map = { s1: '12 OUT 2013', s2a: '12 OUT 2013', s2b: '19 OUT 2013', s2c: '02 NOV 2013', s3: '02 NOV 2013', s5: '03 FEV 2019', s6: '03 FEV 2019', s7: '18 NOV 2025', s8: '18 NOV 2025', s9: '18 NOV 2025', s10: '22 NOV 2025', s12: 'SÁB 07 MAR 2026' };
  const txt = map[s.id]; if (!txt) return; g.save(); g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.font = '600 30px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(txt, 1010, 190); g.restore();
}
function subtitles(t) {
  for (let i = 0; i < VO.length; i++) { const v = VO[i]; if (v.moral || v.end || v.id === 'm2') continue; const d = DURS[v.id] || 2, nx = VO[i + 1];
    const t1 = Math.min(v.t + d + .5, nx ? nx.t - .05 : DUR), a = clamp((t - v.t + .1) / .15) * clamp((t1 - t) / .15); if (a <= 0) continue;
    g.save(); g.globalAlpha = a; g.font = '700 52px Outfit'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const full = (v.who ? v.who + ': ' : '') + v.sub, lines = wrap(full, 880), lh = 64, y0 = 1440 - (lines.length - 1) * lh;
    g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 14; g.shadowOffsetY = 3;
    lines.forEach((L, j) => { const y = y0 + j * lh; if (j === 0 && v.who) { const nm = v.who + ':', wN = g.measureText(nm + ' ').width, wL = g.measureText(L).width, x = W / 2 - wL / 2; g.textAlign = 'left'; g.fillStyle = v.col; g.fillText(nm, x, y); g.fillStyle = '#ffffff'; g.fillText(L.slice(nm.length), x + g.measureText(nm).width, y); g.textAlign = 'center'; } else { g.fillStyle = '#ffffff'; g.fillText(L, W / 2, y); } });
    g.restore(); if (a > .99) push('sub_' + v.id, full, 90, y0 - 52, 990, y0 + lines.length * lh - 40); }
}
let GRAIN = [];
function grain(t, amt) { if (!GRAIN.length) for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = 360; c.height = 640; const x = c.getContext('2d'), d = x.createImageData(360, 640); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); GRAIN.push(c); }
  g.save(); g.globalAlpha = amt; g.globalCompositeOperation = 'overlay'; g.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); g.restore();
  g.save(); g.fillStyle = rad(g, W / 2, H / 2, H * .35, H * .75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.45)']]); g.fillRect(0, 0, W, H); g.restore(); }
function glitch(k) { if (k <= 0) return; const img = g.getImageData(0, 0, W, H); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5;
  const off = document.createElement('canvas'); off.width = W; off.height = H; off.getContext('2d').putImageData(img, 0, 0);
  g.filter = 'none'; g.drawImage(off, 42 * k, 0); g.drawImage(off, -30 * k, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { const y = (i * 211 + Math.floor(k * 97) * 37) % H, h = 20 + (i * 13) % 70; g.drawImage(off, 0, y, W, h, ((i % 2) ? 1 : -1) * 60 * k, y, W, h); }
  g.fillStyle = `rgba(0,229,255,${.12 * k})`; g.fillRect(0, 0, W, H); g.restore(); }
// —— the moral: word by word on a light background; "convite." is a window onto the Pixel Zone ——
let PZC = null;
function pzCanvas(t) { if (!PZC) { PZC = document.createElement('canvas'); PZC.width = W; PZC.height = H; } const save = g; const x = PZC.getContext('2d'); return [PZC, x]; }
function moral(t) {
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, W, H);
  const T0 = 66.0, words = MORAL.map(([w, dt]) => ({ w, t: T0 + dt })), FILL = T0 + MORAL[MORAL.length - 1][1] + .3;
  g.font = '900 80px Montserrat'; g.textBaseline = 'alphabetic';
  const rows = [], maxW = 720; let cur = [], cw = 0; for (const o of words) { const w = g.measureText(o.w + ' ').width; if (cw + w > maxW && cur.length) { rows.push(cur); cur = []; cw = 0; } cur.push({ ...o, ww: w }); cw += w; } rows.push(cur);
  const y0 = 860 - (rows.length - 1) * 56;
  rows.forEach((r, j) => { const rw = r.reduce((s, o) => s + o.ww, 0); let x = 540 - rw / 2; for (const o of r) { const k = spring(seg(t, o.t - .05, o.t + .35)), a = clamp((t - o.t + .05) / .12); if (a > 0) { const sc = lerp(.9, 1, k), y = y0 + j * 104;
        g.save(); g.globalAlpha = a; g.translate(x + o.ww / 2, y - 30); g.scale(sc, sc); g.filter = `blur(${(1 - k) * 6}px)`;
        if (o.w === 'convite.') { const fillK = seg(t, FILL, FILL + .5); g.fillStyle = MAG; g.textAlign = 'center'; g.fillText(o.w, 0, 30);
          if (fillK > 0) { g.filter = 'none'; g.save(); g.globalAlpha = a * fillK; g.beginPath(); const m = g.measureText(o.w); g.rect(-m.width / 2 - 10, -60, m.width + 20, 110); g.clip(); g.globalCompositeOperation = 'source-atop'; g.restore(); }
          g.restore(); if (fillK > 0) trackMatteWord(o.w, x + o.ww / 2, y, t, fillK, '900 80px Montserrat'); }
        else { g.fillStyle = '#121018'; g.textAlign = 'center'; g.fillText(o.w, 0, 30); g.restore(); } }
      x += o.ww; } });
  if (t > FILL + .6) push('moral', MORAL.map(m => m[0]).join(' '), 90, y0 - 100, 850, y0 + rows.length * 104);
}
function trackMatteWord(word, cx, cy, t, k, font) {
  const [c, x] = pzCanvas(t); x.save(); const sg = g; x.clearRect(0, 0, W, H);
  // draw the Pixel Zone into the offscreen canvas through the global "g" swap
  drawInto(x, () => { g.save(); g.translate(-300, cy - 560); g.scale(1.6, 1.6); pixelZone(t, { people: false }); g.restore(); });
  x.globalCompositeOperation = 'destination-in'; x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; x.fillText(word, cx, cy); x.restore();
  g.save(); g.globalAlpha = k; g.drawImage(c, 0, 0); g.font = font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 3; g.strokeStyle = MAG; g.strokeText(word, cx, cy); g.restore();
}
function drawInto(ctx, f) { const keep = g; g = ctx; try { f(); } finally { g = keep; } }
function endCard(t) {
  const lt = t - 72.2 - .3, lt0 = t - 72.2, CX = 540; g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#141a2e'], [1, '#0a1430']]); g.fillRect(0, 0, W, H);
  // corner triangles: cyan top-left, magenta bottom-right
  const tri = eOut(seg(lt, 0, .5)); g.save(); g.fillStyle = CYAN; g.globalAlpha = .9; g.beginPath(); g.moveTo(0, 0); g.lineTo(220 * tri, 0); g.lineTo(0, 220 * tri); g.fill();
  g.fillStyle = MAG; g.beginPath(); g.moveTo(W, H); g.lineTo(W - 220 * tri, H); g.lineTo(W, H - 220 * tri); g.fill(); g.restore();
  // SAI DO SOFÁ. as a window onto the Pixel Zone (track matte), parallax drift
  const [c, x] = pzCanvas(t); x.save(); x.clearRect(0, 0, W, H); drawInto(x, () => { g.save(); g.translate(-60 - lt * 14, 230 - lt * 8); g.scale(1.15, 1.15); pixelZone(t, { people: false }); g.restore(); });
  const mk = document.createElement('canvas'); mk.width = W; mk.height = H; const mg = mk.getContext('2d'); mg.font = 'italic 800 210px "Barlow Condensed"'; mg.textAlign = 'center'; mg.textBaseline = 'alphabetic'; mg.fillStyle = '#000'; mg.fillText('SAI DO', CX, 500); mg.fillText('SOFÁ.', CX, 700);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(mk, 0, 0); x.restore();
  const a = eOut(seg(lt, .1, .6)); g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30); g.drawImage(c, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.font = 'italic 800 210px "Barlow Condensed"'; g.textAlign = 'center'; g.strokeText('SAI DO', CX, 500); g.strokeText('SOFÁ.', CX, 700); g.restore();
  { const k = eIO(seg(lt0, .05, .6)); drawMark(CX, lerp(960, 850, k), lerp(1, .62, k), 1); }
  const c2 = eOut(seg(lt, 1.6, 2.1)); g.save(); g.globalAlpha = c2; g.translate(0, (1 - c2) * 20); g.shadowColor = CYAN; g.shadowBlur = 30; g.fillStyle = CYAN; g.font = 'italic 900 112px "Barlow Condensed"'; g.textAlign = 'center'; g.fillText('O JOGO É AQUI.', CX, 1100); g.restore();
  const d = spring(seg(lt, 2.6, 3.2)); g.save(); g.globalAlpha = clamp(d); g.translate(CX, 1230); g.scale(lerp(.9, 1, d), lerp(.9, 1, d));
  g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, -250, -46, 500, 92, 46); g.fill(); g.strokeStyle = 'rgba(255,0,200,.85)'; g.lineWidth = 3; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, -236, -38, 472, 30, 15); g.fill();
  g.fillStyle = '#fff'; g.font = '900 42px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Marca a tua mãe', 0, 3);
  g.restore(); g.save(); g.globalAlpha = clamp(d); g.fillStyle = '#9aa4c8'; g.font = '600 26px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText('PIXELZONE.PT · CALDAS DA RAINHA', CX, 1360); g.restore();
  if (lt > .7) push('end1', 'SAI DO SOFÁ.', 210, 300, 870, 720); if (lt > 2.2) push('end2', 'O JOGO É AQUI.', 210, 1010, 870, 1120); if (lt > 3.3) push('end3', 'Marca a tua mãe', 290, 1184, 790, 1276);
}
// ——————————————————— the timeline ———————————————————
window.DUR = DUR;
function renderSrc(t) {
  TX.length = 0; const s = shotAt(t), lt = t - s.a;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  const kid = (tod, top) => () => sitBack(g, 540, 1560, .78, { ...INES8, top }, { t });
  let grainAmt = .14;
  if (s.id === 's1') { const k = eIO(seg(t, .1, 3.6)); cam(lerp(3.0, 1.0, k), lerp(770, 540, k), lerp(1600, 980, k), () => livingRoom(t, 'day', { player: kid('day', INES8.top), mom: () => standSide(g, 130, 1190, .62, MAE, { towel: true, t }) })); }
  else if (s.id.startsWith('s2')) { const tod = { s2a: 'day', s2b: 'dusk', s2c: 'night' }[s.id], top = { s2a: '#f2c230', s2b: '#4ab87a', s2c: '#4a7ae0' }[s.id]; cam(1, 540, 980, () => livingRoom(t, tod, { player: kid(tod, top), mom: () => standSide(g, 130, 1190, .62, MAE, { towel: true, t }), tvOn: true, screen: 'game' })); }
  else if (s.id === 's3') { const k = eIO(seg(lt, 0, 6.4)); cam(lerp(1.0, 2.7, k), lerp(540, 770, k), lerp(980, 1600, k), () => livingRoom(t, 'day', { player: kid('day', '#f2c230'), glow: eOut(seg(lt, 2.0, 5.5)) })); }
  else if (s.id === 'w19') yearWipe(t, lt, MAG, '2019', () => cam(2.7, 770, 1600, () => livingRoom(t, 'day', { player: kid('day', '#f2c230'), glow: 1 })), () => teenRoom(t, 0, 0));
  else if (s.id === 's5') teenRoom(t, lt, seg(lt, 4.6, 5.6));
  else if (s.id === 's6') corridor(t, lt, Math.min(eIO(seg(t, 23.5, 24.4)), 1 - eIO(seg(t, 24.9, 25.7))));
  else if (s.id === 's7') { grainAmt = .2; cam(2.7, 770, 1600, () => livingRoom(t, 'night', { noPlayer: true })); g.fillStyle = `rgba(0,0,0,${1 - eOut(seg(lt, 0, .8))})`; g.fillRect(0, 0, W, H); }
  else if (s.id === 's8') { const grab = eIO(seg(t, 28.1, 28.8)), lift = eIO(seg(t, 28.8, 29.3)), k = eIO(seg(t, 28.9, 32.6)), on = t > 29.6;
    cam(lerp(2.7, 1.0, k), lerp(770, 540, k), lerp(1600, 980, k), () => { livingRoom(t, 'night', { tvOn: on, screen: on ? 'game' : 'off', padDY: -lift * 600, padDX: -lift * 230, player: () => { if (k > .05) sitBack(g, 540, 1560, .98, MAE_N, { t }); } });
      if (lift < 1) { const hx = lerp(1000, 800, grab) - lift * 230, hy = lerp(1300, 1560, grab) - lift * 600; g.save(); g.lineCap = 'round'; g.strokeStyle = '#8f4433'; g.lineWidth = 70; g.beginPath(); g.moveTo(1200, 1100 - lift * 600); g.lineTo(hx + 40, hy - 30); g.stroke(); g.fillStyle = '#e8e2dc'; g.beginPath(); g.ellipse(hx, hy, 46, 40, 0, 0, 7); g.fill(); g.restore(); } }); }
  else if (s.id === 's9') { g.fillStyle = '#05040a'; g.fillRect(0, 0, W, H); screen(t, 0, 300, W, 1300, 'lose'); const n = Math.min(47, Math.floor(1 + Math.pow(seg(lt, .2, 2.4), 1.6) * 46));
    const flash = [0, .8, 1.6].some(a => lt > a && lt < a + .5); if (flash || lt > 2.1) { g.save(); g.fillStyle = '#ff3a5a'; g.shadowColor = '#ff3a5a'; g.shadowBlur = 40; g.font = 'italic 800 190px "Barlow Condensed"'; g.textAlign = 'center'; g.fillText('GAME OVER', 540, 940); g.restore(); }
    g.fillStyle = '#ffffff'; g.font = '700 54px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(`TENTATIVAS: ${String(n).padStart(2, '0')}`, 540, 1100); g.textAlign = 'left'; push('go', 'GAME OVER TENTATIVAS ' + n, 140, 800, 940, 1130); }
  else if (s.id === 's10') notebook(t, lt);
  else if (s.id === 'w26') yearWipe(t, lt, '#00b8d8', '2026', () => notebook(t, lt + 4.8), () => adultRoom(t, 0, 0));
  else if (s.id === 's12') adultRoom(t, lt, eOut(seg(t, 43.2, 43.6)));
  else if (s.id === 's13') { phoneUI(t, lt - .2); if (lt < .45) { const k = 1 - lt / .45; g.save(); g.globalAlpha = .35 * k; for (let i = 1; i < 6; i++) { g.drawImage(cv, -i * 12 * k, -i * 20 * k, W + i * 24 * k, H + i * 40 * k); } g.restore(); } }
  else if (s.id === 's14') { grainAmt = .06; const z = lerp(1.32, 1.0, eIO(seg(t, 61.8, 64.0))), drift = lt * 12;
    const score = [0, Math.min(5, Math.floor(seg(t, 53.2, 57.0) * 5.99))], it = eOut(seg(t, 57.8, 58.3)) * (1 - eOut(seg(t, 62.6, 63.2))), mt = eOut(seg(t, 60.3, 60.8)) * (1 - eOut(seg(t, 62.6, 63.2)));
    cam(z, 545 + drift, 1180 - drift * .5, () => pixelZone(t, { people: true, score, inesTurn: it, momTurn: mt }));
    const hk = spring(seg(t, 62.3, 62.9)); if (t > 62.3) { g.save(); g.globalAlpha = clamp((63.8 - t) / .4); g.shadowColor = MAG; g.shadowBlur = 30; heart(g, 545, 1060 - hk * 60, lerp(.9, 1.6, hk)); g.restore(); }
    if (lt < .5) { const k = 1 - eOut(lt / .5); g.save(); g.globalAlpha = k; phoneUI(t, 6.6); g.restore(); } }
  else if (s.id === 's15') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); grainAmt = 0; }
  else if (s.id === 's16') { moral(t); grainAmt = .05; }
  else if (s.id === 's17') { endCard(t); grainAmt = .04; }
  if (s.id === 's8' && t > 29.6 && t < 29.6 + 4 / 24) glitch(1 - (t - 29.6) * 6);
  if (s.id === 'w19' || s.id === 'w26') grainAmt = .1;
  return { s, grainAmt };
}
// ——————————————————— the fast cut: output time → source time ———————————————————
// [id, out start, out end, source start, source end]; every shot plays its source span in its new length
const CUT = [
  ['s1', 0, 4.7, 0, 5.3], ['s2a', 4.7, 5.4, 5.3, 6.0], ['s2b', 5.4, 6.1, 6.33, 7.03], ['s2c', 6.1, 6.8, 7.36, 8.06], ['s3', 6.8, 11.2, 8.4, 15.0],
  ['w19', 11.2, 12.4, 15.0, 17.0], ['s5', 12.4, 17.0, 17.0, 22.8], ['s6', 17.0, 19.6, 22.8, 26.0], ['s7', 19.6, 20.6, 26.0, 28.0], ['s8', 20.6, 24.4, 28.0, 33.0],
  ['s9', 24.4, 26.6, 33.0, 35.8], ['s10', 26.6, 29.6, 35.8, 40.6], ['w26', 29.6, 30.7, 40.6, 42.2], ['s12', 30.7, 33.4, 42.2, 46.2], ['s13', 33.4, 40.6, 46.2, 52.8],
  ['s14', 40.6, 49.0, 52.8, 64.0], ['s15', 49.0, 49.7, 64.0, 65.6], ['s16', 49.7, 54.5, 65.6, 70.4], ['logo', 54.5, 55.65, 72.2, 72.2], ['s17', 55.65, 60.75, 72.2, 77.3],
].map(([id, a, b, sa, sb]) => ({ id, a, b, sa, sb }));
const OUT = 60.75;
const cutAt = t => CUT.find(c => t >= c.a && t < c.b) || CUT[CUT.length - 1];
const toSrc = t => { const c = cutAt(t); return c.sa + (t - c.a) * (c.sb - c.sa) / (c.b - c.a); };
const toOut = ts => { const c = CUT.find(c => ts >= c.sa && ts < c.sb); return c ? c.a + (ts - c.sa) * (c.b - c.a) / (c.sb - c.sa) : null; };
// the voices on the new timeline (kinetic captions: word by word); key = the word that glows
export const VON = [
  { id: 'i1', t: .15, who: 'INÊS', col: CYAN, key: 'comigo!' }, { id: 'm1', t: 2.05, who: 'MÃE', col: MAG, key: 'nada' },
  { id: 'n1', t: 4.85, key: 'sempre' }, { id: 'n2', t: 7.0, key: 'segundo' }, { id: 'n3', t: 9.6, key: 'Ninguém' },
  { id: 'n4', t: 12.6, key: 'perguntar.' }, { id: 'n5', t: 14.8, key: 'fechada.' }, { id: 'n6', t: 17.4, key: 'batia.' },
  { id: 'n7', t: 20.7, key: 'consola.' }, { id: 'n8', t: 24.5, key: 'Muitas' }, { id: 'n9', t: 26.8, key: 'caderno' }, { id: 'n10', t: 30.9, key: 'mensagem.' },
  { id: 'm2', t: 36.05, who: 'MÃE', col: MAG, phone: true }, { id: 'n11', t: 41.2, key: 'nenhuma' }, { id: 'n12', t: 42.8, key: 'largou' },
  { id: 'i2', t: 44.5, who: 'INÊS', col: CYAN, key: 'jogas?' }, { id: 'm3', t: 46.4, who: 'MÃE', col: MAG, key: 'pedir.' },
  { id: 'n13', t: 50.1, moral: true }, { id: 'n14', t: 56.0, end: true },
];
let WORDS = {};
// kinetic captions: each word springs in (1.35→1, blur 6→0) on its beat and rises from behind the line (mask reveal)
// hand-made card breaks where the automatic split reads badly (words per card)
const SPLIT = { i1: [2, 4], m1: [2, 5], i2: [3, 4], m3: [3, 3], n9: [3, 5], n10: [2, 5] };
function cards(ws, lim = 6) { // split a line into cards of up to 6 words, preferring to break after punctuation
  const out = []; let cur = [];
  ws.forEach((w, i) => { cur.push(w); const left = ws.length - i - 1, punct = /[,.!?…]$/.test(w[0]);
    if (cur.length >= lim || (punct && cur.length >= 3 && left >= 2) || (cur.length >= 4 && left > 0 && left < 3 && cur.length + left > lim)) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur); return out;
}
function captions(t) {
  for (let i = 0; i < VON.length; i++) { const v = VON[i]; if (v.moral || v.end || v.phone) continue;
    const ws = WORDS[v.id] || [], d = DURS[v.id] || 2, nx = VON[i + 1], t1 = Math.min(v.t + d + .45, nx ? nx.t - .05 : OUT);
    if (t < v.t - .1 || t > t1) continue;
    const sp = SPLIT[v.id]; let cs; if (sp) { cs = []; let k = 0; for (const n of sp) { cs.push(ws.slice(k, k + n)); k += n; } } else cs = cards(ws, v.who ? 4 : 6); let ci = 0; for (let j = 1; j < cs.length; j++) if (t >= v.t + cs[j][0][1] - .08) ci = j;
    const card = cs[ci], cEnd = ci < cs.length - 1 ? v.t + cs[ci + 1][0][1] - .08 : t1, out = clamp((cEnd - t) / .12);
    g.save(); g.font = '900 54px Montserrat'; g.textBaseline = 'alphabetic';
    const items = card.map(([w, dt]) => ({ w, dt, ww: g.measureText(w + ' ').width }));
    if (v.who && ci === 0) { g.font = '900 54px Montserrat'; items.unshift({ w: v.who === 'INÊS' ? 'Inês:' : 'Mãe:', dt: -.08, ww: 0, name: true }); items[0].ww = g.measureText(items[0].w + ' ').width; }
    const rows = []; let cur = [], cw = 0; for (const o of items) { if (cw + o.ww > 740 && cur.length) { rows.push(cur); cur = []; cw = 0; } cur.push(o); cw += o.ww; } rows.push(cur);
    const lh = 74, yb = 1400 - (rows.length - 1) * lh;
    rows.forEach((r, j) => { const rw = r.reduce((s, o) => s + o.ww, 0); let x = 540 - rw / 2; const y = yb + j * lh;
      g.save(); g.beginPath(); g.rect(0, y - 78, W, 98); g.clip();
      for (const o of r) { const tw = v.t + o.dt, k = clamp((t - tw + .06) / .34); if (k > 0) { const e = eOut(k), sc = lerp(.9, 1, spring(k)), rise = (1 - e) * 60, isKey = o.w === v.key;
          const col = o.name ? v.col : isKey ? (v.col || CYAN) : '#ffffff';
          g.save(); g.globalAlpha = e * out; g.translate(x + o.ww / 2, y + rise); g.scale(sc, sc); g.filter = `blur(${(1 - e) * 5}px)`; g.textAlign = 'center';
          g.shadowColor = isKey ? col : 'rgba(0,0,0,.85)'; g.shadowBlur = isKey ? 26 : 14; g.shadowOffsetY = isKey ? 0 : 3;
          g.fillStyle = col; g.fillText(o.w, -g.measureText(' ').width / 2, 0); g.restore(); }
        x += o.ww; }
      g.restore(); });
    g.restore(); if (out > .99 && t > v.t + card[card.length - 1][1] + .4) push('cap_' + v.id + '_' + ci, items.map(o => o.w).join(' '), 90, yb - 70, 850, yb + rows.length * lh - 50); }
}
// whip transitions: the new shot slides in fast with a directional motion-blur trail, then a small zoom punch
const WHIP = new Set(['s1', 's3', 's5', 's6', 's7', 's8', 's9', 's10', 's12', 's13', 's14', 's16']);
let TMP = null;
function whip(t, c) {
  if (!WHIP.has(c.id) || c.a === 0) return; const lt = t - c.a, k = seg(lt, 0, .4), z = seg(lt, 0, .55); if (k >= 1 && z >= 1) return;
  if (!TMP) { TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; } const x = TMP.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(cv, 0, 0);
  const dir = CUT.indexOf(c) % 2 ? 1 : -1, dx = (1 - eOut(k)) * W * .5 * dir, sc = lerp(1.08, 1, eOut(z));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05040a'; g.fillRect(0, 0, W, H);
  const n = k < 1 ? 7 : 0; for (let i = n; i >= 0; i--) { g.globalAlpha = i ? .14 : 1; g.save(); g.translate(W / 2 + dx + i * 34 * dir * (1 - k), H / 2); g.scale(sc, sc); g.drawImage(TMP, -W / 2, -H / 2); g.restore(); }
  g.restore();
}
// ——————————————————— Pixel Zone logo: mark + 12-frame sting (anticipation → start → answer → chase → overtake → brake → return → meet → impact → reveal → logo) ———————————————————
function para(x, y, w, h, col, a = 1) { const sl = h * .75; g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2 + sl / 2, y - h / 2); g.lineTo(x + w / 2 + sl / 2, y - h / 2); g.lineTo(x + w / 2 - sl / 2, y + h / 2); g.lineTo(x - w / 2 - sl / 2, y + h / 2); g.closePath(); g.fill(); g.restore(); }
function drawMark(cx, cy, sc, a = 1, text = 1) {
  g.save(); g.globalAlpha *= a; g.translate(cx, cy); g.scale(sc, sc);
  para(22, -98, 104, 70, CYAN); para(-22, 84, 104, 70, MAG);
  if (text > 0) { g.globalAlpha *= text; g.fillStyle = '#ffffff'; g.font = '900 98px Montserrat'; g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.fillText('PIXEL', -26, 36); g.textAlign = 'left'; g.fillText('ZONE', 26, 36); }
  g.restore();
}
function halftone(x0, y0, dx, dy, col, a) { g.save(); g.fillStyle = col; for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { const r = (1 - (i + j) / 22) * 7; if (r <= 0) continue; g.globalAlpha = a; g.beginPath(); g.arc(x0 + dx * i * 22, y0 + dy * j * 22, r, 0, 7); g.fill(); } g.restore(); }
// keyframes [time, x, y, w, h] for the cyan and the magenta piece
const KC = [[0, 260, 1120, 70, 46], [.1, 620, 900, 420, 260], [.2, 710, 760, 360, 220], [.3, 640, 820, 330, 200], [.4, 490, 1080, 320, 190], [.5, 420, 720, 250, 150], [.6, 480, 760, 220, 140], [.7, 558, 836, 166, 112], [1.15, 562, 862, 104, 70]];
const KM = [[0, 830, 700, 70, 46], [.1, 1310, 560, 300, 180], [.2, 480, 1150, 320, 200], [.3, 440, 1060, 330, 200], [.4, 700, 800, 340, 200], [.5, 710, 1250, 250, 150], [.6, 620, 1180, 220, 140], [.7, 522, 1092, 166, 112], [1.15, 518, 1044, 104, 70]];
function keyAt(K, lt) { lt = clamp(lt, 0, 1.15); let i = 0; while (i < K.length - 2 && lt > K[i + 1][0]) i++; const [t0, ...a] = K[i], [t1, ...b] = K[i + 1], k = eIO(clamp((lt - t0) / (t1 - t0))); return a.map((v, j) => lerp(v, b[j], k)); }
function sting(lt) {
  const light = lt >= .2 && lt < .5;
  g.fillStyle = light ? '#f4efe6' : lin(g, 0, 0, 0, H, [[0, '#141a2e'], [1, '#0a1430']]); g.fillRect(0, 0, W, H); const hf = 1 - seg(lt, .95, 1.15);
  if (light) { g.save(); g.fillStyle = '#0a1430'; g.translate(540, 960); g.rotate(-.32); [[-900, 60], [-520, 26], [640, 80], [980, 40]].forEach(([y, h]) => g.fillRect(-1200, y, 2400, h)); g.restore(); }
  halftone(1060, 1900, -1, -1, lt < .5 ? CYAN : MAG, .5 * hf); halftone(20, 20, 1, 1, lt < .5 ? MAG : CYAN, lt > .5 ? .35 * hf : 0);
  // pieces with motion-blur trails (echoes) and speed streaks
  const piece = (K, col) => { const [x, y, w, h] = keyAt(K, lt), [px, py] = keyAt(K, lt - .09), v = Math.hypot(x - px, y - py) * .35;
    if (v > 6 && lt < .75) { for (let i = 5; i >= 1; i--) { const [ex, ey, ew, eh] = keyAt(K, lt - i * .016); para(ex, ey, ew, eh, col, .14); }
      let ang = Math.atan2(y - py, x - px); { const back = Math.abs(ang) > Math.PI / 2, base = back ? Math.PI : 0, d = ((ang - base + 3 * Math.PI) % (2 * Math.PI)) - Math.PI; ang = base + clamp(d, -.35, .35); } g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const off = (i - 2.5) * h * .22, len = Math.min(v * 4, 700) * (.5 + .5 * ((i * 37) % 10) / 10);
        g.globalAlpha = .7; g.lineWidth = 4 + (i % 3) * 3; g.beginPath(); const ox = -Math.sin(ang) * off, oy = Math.cos(ang) * off; g.moveTo(x + ox - Math.cos(ang) * w * .4, y + oy - Math.sin(ang) * w * .4); g.lineTo(x + ox - Math.cos(ang) * (w * .4 + len), y + oy - Math.sin(ang) * (w * .4 + len)); g.stroke(); } g.restore(); }
    para(x, y, w, h, col); };
  if (lt < .78) { piece(KC, CYAN); piece(KM, MAG); }
  // 08 meet: white flare between the two pieces
  if (lt > .6 && lt < .79) { const k = Math.sin(clamp((lt - .6) / .19) * Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(540 - 420, 0, 540 + 420, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.globalAlpha = k; g.fillRect(540 - 420 * k, 958, 840 * k, 5); g.shadowColor = '#fff'; g.shadowBlur = 40; g.fillRect(540 - 120, 957, 240, 7); g.restore(); }
  // 09 impact / 10 reveal: burst from the edges, wordmark lands (1.45 → 1)
  if (lt >= .78) { const kb = clamp((lt - .78) / .12), out = 1 - eOut(seg(lt, .95, 1.15));
    if (out > 0) { g.save(); for (let i = 0; i < 16; i++) { const ang = i / 16 * Math.PI * 2 + .2, r0 = 1250, r1 = lerp(1250, 620 + (i % 3) * 90, eOut(kb)), wd = .07 + (i % 2) * .04;
        g.fillStyle = [CYAN, MAG, '#ffffff'][i % 3]; g.globalAlpha = out; g.beginPath(); g.moveTo(540 + Math.cos(ang - wd) * r0, 960 + Math.sin(ang - wd) * r0); g.lineTo(540 + Math.cos(ang + wd) * r0, 960 + Math.sin(ang + wd) * r0); g.lineTo(540 + Math.cos(ang) * r1, 960 + Math.sin(ang) * r1); g.fill(); } g.restore(); }
    const sc = lt < .95 ? lerp(1.6, 1.12, eOut(seg(lt, .78, .95))) : lerp(1.12, 1, eOut(seg(lt, .95, 1.15))); drawMark(540, 960, sc, 1, 1); }
  if (lt > .9) push('logo', 'PIXEL ZONE', 170, 820, 910, 1080);
}
function stampOut(c) { const map = { s1: '12 OUT 2013', s2a: '12 OUT 2013', s2b: '19 OUT 2013', s2c: '02 NOV 2013', s3: '02 NOV 2013', s5: '03 FEV 2019', s6: '03 FEV 2019', s7: '18 NOV 2025', s8: '18 NOV 2025', s9: '18 NOV 2025', s10: '22 NOV 2025', s12: 'SÁB 07 MAR 2026' };
  const txt = map[c.id]; if (!txt) return; g.save(); g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.font = '600 30px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(txt, 840, 285); g.restore(); }
window.DUR = OUT;
window.render = t => {
  TX.length = 0; const c = cutAt(t), ts = toSrc(t);
  const r = renderSrc(ts);
  whip(t, c);
  if (c.id === 'logo') { sting(t - c.a); grain(t, .03); return; }
  if (c.id !== 's15') grain(t, r.grainAmt);
  stampOut(c);
  captions(t);
  if (t > 48.5 && t < 49.0) { g.fillStyle = `rgba(0,0,0,${seg(t, 48.5, 49.0)})`; g.fillRect(0, 0, W, H); }
  if (t >= 49.7 && t < 50.0) { g.fillStyle = `rgba(0,0,0,${1 - seg(t, 49.7, 50.0)})`; g.fillRect(0, 0, W, H); }
};
window.TEXTS = () => TX.map(({ id, text, x0, y0, x1, y1 }) => ({ id, text, x0, y0, x1, y1 }));
window.CUES = () => VON.map((v, i) => ({ t0: v.t, t1: Math.min(v.t + (DURS[v.id] || 2) + .45, VON[i + 1] ? VON[i + 1].t - .05 : OUT), text: (WORDS[v.id] || []).map(w => w[0]).join(' ') }));
// sound events: the situation (moved from the source timeline), a whoosh on every whip, the voices
const EV = [];
const ev = (t, type, o = {}) => { if (t != null) EV.push({ t: +t.toFixed(3), type, ...o }); };
const evS = (ts, type, o = {}) => ev(toOut(ts), type, o);
for (let x = .2; x < 4.6; x += .3) ev(x, 'btn'); ev(0, 'gameMusic', { d: 6.8 });
evS(21.6, 'door'); for (let x = 17.2; x < 20.6; x += .8) ev(x, 'tick');
evS(28.15, 'pick'); evS(29.6, 'static'); ev(toOut(29.8), 'gameMusic', { d: 2.4, g: .6 });
[33.0, 33.8, 34.6].forEach(x => evS(x, 'lose')); for (let x = 26.8; x < 29.4; x += .1) ev(x, 'pencil');
evS(43.3, 'notif'); ev(35.9, 'notif');
for (let x = 41.0; x < 44.0; x += .22) ev(x, 'btn', { g: .5 }); ev(40.7, 'room', { d: 7.8 }); ev(45.2, 'laugh'); ev(46.9, 'laugh'); evS(62.3, 'heart');
ev(49.7, 'chord'); ev(53.9, 'shimmer');
// logo sting (12-frame motion study): start, overtake, flare, impact; then the end card
ev(54.58, 'whip'); ev(54.88, 'whip'); ev(55.0, 'whip'); ev(55.22, 'shimmer'); ev(55.3, 'impact'); ev(58.6, 'chime');
ev(11.2, 'whoosh'); ev(29.6, 'whoosh');
CUT.forEach(c => { if (WHIP.has(c.id) && c.a > 0) ev(c.a - .05, 'whip'); });
VON.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV.sort((a, b) => a.t - b.t);
await Promise.all(['900 60px Montserrat', '800 92px Outfit', '700 52px Outfit', 'italic 800 230px "Barlow Condensed"', '600 30px "JetBrains Mono"', '700 96px Caveat'].map(f => document.fonts.load(f)));
LOGO = new Image(); LOGO.src = 'refs/logo-pixel-zone.png'; await LOGO.decode();
DURS = await (await fetch('voices/dur.json')).json();
WORDS = await (await fetch('voices/words.json')).json();
MORAL = WORDS.n13.map(([w, dt]) => [w, dt]);
window.READY = true;
