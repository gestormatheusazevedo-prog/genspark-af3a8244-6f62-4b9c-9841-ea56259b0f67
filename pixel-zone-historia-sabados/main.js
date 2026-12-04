// Pixel Zone · Histórias — "Sábados" (ficção). 1080×1920, ~64 s. Pai e filha: sábados de quinze em quinze dias,
// a vida que os afasta e a reserva de 3 horas na Pixel Zone (Copo Gamer de oferta, uma por estação — oferta da loja pixelzone.pt).
import { W, H, clamp, lerp, seg, eOut, eIO, spring, mixc, rr, lin, rad, texture, sitBack, standSide, standBack, sitSide, sitFront, handAt, pad, heart } from './draw.js';
const cv = document.getElementById('ov'); let g = cv.getContext('2d');
const CYAN = '#00e5ff', MAG = '#ff00c8';
const LEO8 = { top: '#4ec9a0', hair: '#3a2418', style: 'pony', tie: '#ff5aa0', pants: '#c9a57c' };
const LEO15 = { top: '#3a4a8a', hair: '#3a2418', style: 'long', pants: '#2a2f45' };
const LEO18 = { top: '#ffb04a', hair: '#4a2c1c', style: 'long', pants: '#3a4258' };
const PAI = { top: '#3e6a9a', hair: '#2a1e18', style: 'short', pants: '#2c3042', collar: true };
const PAI26 = { ...PAI, hair: '#8a837c', top: '#5a4a7a' };
let MORAL = [], LOGO = null, COPO = null, DURS = {};
// —— camera ——
function cam(z, fx, fy, f) { g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-fx, -fy); f(); g.restore(); }
// —— layers: draw a group off-screen with the current camera, then composite it blurred (depth of field) or with a soft shadow ——
const POOL = []; let DEPTH = 0;
function layer(fn, o = {}) {
  const blur = o.blur || 0, sh = o.shadow || 0; if (blur < .3 && !sh) return fn();
  if (!POOL[DEPTH]) { const c = document.createElement('canvas'); c.width = W; c.height = H; POOL[DEPTH] = c; }
  const c = POOL[DEPTH++], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(g.getTransform()); x.globalAlpha = 1; x.filter = 'none';
  try { drawInto(x, fn); } finally { DEPTH--; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (blur >= .3) { g.drawImage(c, 0, 0); g.filter = `blur(${blur.toFixed(1)}px)`; g.drawImage(c, 0, 0); }
  else { g.shadowColor = `rgba(8,6,18,${sh})`; g.shadowBlur = 46; g.shadowOffsetY = 14; g.drawImage(c, 0, 0); }
  g.restore();
}
const zoomNow = () => Math.hypot(g.getTransform().a, g.getTransform().b);
const soft = f => () => layer(f, { shadow: .38 });

// ——————————————————— the living room (day / dusk / night) ———————————————————
const TOD = {
  day: { wall: ['#e2c29c', '#c99d73'], floor: ['#b07c52', '#8a5c3a'], sky: ['#9fd0f0', '#e8f4fb'], light: 'rgba(255,236,200,.0)', night: 0 },
  dusk: { wall: ['#e6a77c', '#b77552'], floor: ['#a0623e', '#7a4628'], sky: ['#ff9a62', '#ffd2a0'], light: 'rgba(255,150,90,.12)', night: 0 },
  flat: { wall: ['#cfd9cf', '#a7b8a9'], floor: ['#b07c52', '#8a5c3a'], sky: ['#9fd0f0', '#e8f4fb'], light: 'rgba(255,236,200,.0)', night: 0 },
  night: { wall: ['#2c3456', '#1a2140'], floor: ['#2a2a44', '#1a1a2e'], sky: ['#0b1230', '#1a2450'], light: 'rgba(0,0,0,0)', night: 1 },
};
function livingRoom(t, tod, o = {}) {
  const P = TOD[tod], dof = o.dof ?? (1.5 + (zoomNow() - 1) * 6);
  layer(() => {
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
  // a floating shelf with books, a photo and a small plant; a floor lamp; a plant by the cabinet
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(392, 548, 330, 12); g.fillStyle = '#7a5236'; g.fillRect(380, 532, 340, 16);
  [[396, 70, '#c0504a'], [420, 84, '#3e6a8a'], [446, 64, '#e0b04a'], [468, 78, '#5a8a5a'], [492, 60, '#8a5a9a']].forEach(([x, h, c]) => { g.fillStyle = lin(g, x, 0, x + 22, 0, [[0, mixc(c, '#ffffff', .15)], [1, mixc(c, '#000000', .3)]]); g.fillRect(x, 532 - h, 22, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, 532 - h + 10, 14, 3); });
  g.save(); g.translate(560, 486); g.rotate(-.05); g.fillStyle = '#f4ece0'; g.fillRect(-36, -44, 72, 90); g.fillStyle = lin(g, 0, -36, 0, 30, [[0, '#f0b080'], [1, '#c06a50']]); g.fillRect(-28, -36, 56, 64); g.fillStyle = '#5a3a2a'; g.beginPath(); g.arc(-8, 6, 10, 0, 7); g.arc(12, 4, 9, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#d8d2c8'; rr(g, 640, 500, 50, 34, 6); g.fill(); g.fillStyle = '#5a9a6a'; for (let i = 0; i < 5; i++) { g.save(); g.translate(665, 502); g.rotate(-1 + i * .5); g.beginPath(); g.ellipse(0, -22, 9, 24, 0, 0, 7); g.fill(); g.restore(); }
  g.strokeStyle = '#2a2420'; g.lineWidth = 8; g.beginPath(); g.moveTo(1010, 1170); g.lineTo(1010, 700); g.lineTo(970, 670); g.stroke(); g.fillStyle = lin(g, 0, 620, 0, 700, [[0, '#f6e6c8'], [1, '#d8b888']]); g.beginPath(); g.moveTo(920, 700); g.lineTo(1020, 700); g.lineTo(1000, 620); g.lineTo(940, 620); g.fill();
  if (tod !== 'day') { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 970, 720, 10, 380, [[0, 'rgba(255,190,110,.45)'], [1, 'rgba(255,190,110,0)']]); g.fillRect(560, 300, 520, 900); g.restore(); }
  // floor + rug
  // TV cabinet, console, TV (still part of the background group)
  g.fillStyle = lin(g, 0, 980, 0, 1180, [[0, '#6a4630'], [1, '#4a2f20']]); rr(g, 290, 990, 500, 190, 10); g.fill();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(300, 1060, 480, 4); g.fillStyle = '#c8a070'; g.fillRect(530, 1100, 20, 4);
  g.fillStyle = '#e8e6ea'; rr(g, 610, 950, 120, 40, 6); g.fill(); g.fillStyle = '#3ac8ff'; g.fillRect(620, 966, 10, 4);
  g.fillStyle = '#121218'; rr(g, 300, 590, 480, 330, 14); g.fill(); g.fillRect(520, 920, 40, 70);
  screen(t, 314, 604, 452, 302, o.screen || (P.night && !o.tvOn ? 'off' : 'game'), o);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.beginPath(); g.moveTo(314, 604); g.lineTo(480, 604); g.lineTo(380, 906); g.lineTo(314, 906); g.fill();
  g.fillStyle = '#b06a40'; rr(g, 830, 1080, 90, 100, 10); g.fill(); g.fillStyle = '#4a8a5a'; for (let i = 0; i < 7; i++) { g.save(); g.translate(875, 1086); g.rotate(-1.3 + i * .43); g.beginPath(); g.ellipse(0, -90, 24, 92, 0, 0, 7); g.fill(); g.restore(); }
  }, { blur: dof });
  g.fillStyle = lin(g, 0, 1180, 0, H, [[0, P.floor[0]], [1, P.floor[1]]]); g.fillRect(0, 1180, W, H - 1180);
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(540 + i * 70, 1180); g.lineTo(540 + i * 190, H); g.stroke(); }
  g.fillStyle = mixc('#3e4a6c', P.wall[1], P.night ? .1 : 0); g.beginPath(); g.moveTo(170, 1300); g.lineTo(910, 1300); g.lineTo(1050, 1820); g.lineTo(30, 1820); g.fill();
  g.strokeStyle = '#c9cfe0'; g.lineWidth = 10; g.beginPath(); g.moveTo(200, 1320); g.lineTo(880, 1320); g.lineTo(1005, 1790); g.lineTo(75, 1790); g.closePath(); g.stroke();
  texture(g, 0, 1180, W, H - 1180, .06);
  g.fillStyle = mixc('#e9dcc8', P.wall[1], .2); g.fillRect(0, 1168, W, 16);
  // the second controller and its cable
  const cx = 770, cy = 1620;
  if (!o.noPad) { g.strokeStyle = '#151518'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 40, cy - 30); g.bezierCurveTo(820, 1300, 760, 1120, 690, 990); g.stroke(); pad(g, cx + (o.padDX || 0), cy + (o.padDY || 0), .95, { glow: o.glow || 0, rot: -.12 }); }
  // the first controller's cable to the player
  if (o.player) { g.strokeStyle = '#151518'; g.lineWidth = 6; g.beginPath(); g.moveTo(540, 1470); g.bezierCurveTo(560, 1300, 640, 1100, 660, 990); g.stroke(); }
  if (o.player) soft(o.player)();
  if (o.mom) soft(o.mom)();
  // light: daylight wash / dusk glow / night blue + the TV glow
  if (P.light !== 'rgba(0,0,0,0)') { g.fillStyle = P.light; g.fillRect(0, 0, W, H); }
  if (P.night) { g.fillStyle = 'rgba(8,14,40,.42)'; g.fillRect(0, 0, W, H); if (o.tvOn || o.screen === 'game') { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 540, 760, 50, 900, [[0, 'rgba(90,150,255,.28)'], [1, 'rgba(90,150,255,0)']]); g.fillRect(0, 0, W, H); g.restore(); } }
}
// what the TV shows: a generic platform game, or off, or the defeat screen
function screen(t, x, y, w, h, mode, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  if (mode === 'off') { g.fillStyle = '#05060a'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 20, y + 10, w * .4, 8); }
  else if (mode === 'race') race(t, x, y, w, h, o.race || {});
  else if (mode === 'game' || mode === 'lose') {
    g.fillStyle = lin(g, 0, y, 0, y + h, [[0, '#5aa8ff'], [1, '#bfe6ff']]); g.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x + ((i * 140 + t * 30) % (w + 100)) - 50, y + 40 + i * 18, 40, 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#4aa05a'; g.fillRect(x, y + h * .78, w, h * .22); g.fillStyle = '#7a4a2a'; for (let i = 0; i < 6; i++) g.fillRect(x + ((i * 90 - t * 60) % (w + 90) + w + 90) % (w + 90) - 45, y + h * .6, 50, 20);
    const px = x + w * .35 + Math.sin(t * 3) * 30; g.fillStyle = '#ff4a5a'; g.fillRect(px, y + h * .64, 22, 30); g.fillStyle = '#ffe0c0'; g.fillRect(px + 4, y + h * .6, 14, 12);
    if (mode === 'lose') { g.fillStyle = 'rgba(10,4,20,.78)'; g.fillRect(x, y, w, h); }
  }
  g.restore();
}
// the racing game on the TV (generic, no brand): her car yellow, his car blue; lead > 0 = he is ahead; finish 0..1 brings the line; banner
function race(t, x, y, w, h, r) {
  const hz = y + h * .42, cx = x + w / 2;
  g.fillStyle = lin(g, 0, y, 0, hz, [[0, '#ff9a6a'], [1, '#ffd9a0']]); g.fillRect(x, y, w, hz - y);
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(cx + w * .22, hz - h * .08, h * .1, 0, 7); g.fill();
  g.fillStyle = '#6a3a6a'; g.beginPath(); g.moveTo(x, hz); for (let i = 0; i <= 8; i++) g.lineTo(x + i * w / 8, hz - (i % 2 ? h * .1 : h * .04)); g.lineTo(x + w, hz); g.fill();
  g.fillStyle = '#4aa05a'; g.fillRect(x, hz, w, y + h - hz);
  g.fillStyle = '#4a4a55'; g.beginPath(); g.moveTo(cx - w * .05, hz); g.lineTo(cx + w * .05, hz); g.lineTo(x + w * .98, y + h); g.lineTo(x + w * .02, y + h); g.fill();
  g.save(); g.lineWidth = Math.max(3, w * .02); g.setLineDash([w * .04, w * .04]); g.lineDashOffset = -t * w * .5;
  for (const [sx, ex] of [[-.05, .02], [.05, .98]]) { g.strokeStyle = '#e83a3a'; g.beginPath(); g.moveTo(cx + sx * w, hz); g.lineTo(x + ex * w, y + h); g.stroke(); g.strokeStyle = '#ffffff'; g.lineDashOffset = -t * w * .5 + w * .04; g.beginPath(); g.moveTo(cx + sx * w, hz); g.lineTo(x + ex * w, y + h); g.stroke(); g.lineDashOffset = -t * w * .5; }
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = Math.max(2, w * .008); g.beginPath(); g.moveTo(cx, hz); g.lineTo(cx, y + h); g.stroke(); g.restore();
  const fk = r.finish || 0; if (fk > 0) { const ly = lerp(hz + 4, y + h * .86, eIO(fk)), half = lerp(w * .05, w * .45, (ly - hz) / (y + h - hz)); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(cx - half + i * half / 6, ly - 6, half / 6, 12); } }
  const car = (col, px, py, sc) => { g.save(); g.translate(px, py); g.scale(sc, sc); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 26, 62, 12, 0, 0, 7); g.fill();
    g.fillStyle = mixc(col, '#000000', .25); rr(g, -60, -20, 120, 44, 12); g.fill(); g.fillStyle = col; rr(g, -54, -28, 108, 38, 12); g.fill(); g.fillStyle = '#2a3446'; rr(g, -36, -46, 72, 24, 8); g.fill();
    g.fillStyle = '#ff4a4a'; g.fillRect(-50, -12, 16, 8); g.fillRect(34, -12, 16, 8); g.fillStyle = '#111'; g.fillRect(-58, 14, 22, 14); g.fillRect(36, 14, 22, 14); g.restore(); };
  const lead = r.lead || 0, base = y + h * .8, sc = w / 900;
  const yb = base + Math.max(0, -lead) * h * .2 * 0 - lead * h * .14, yy = base + lead * h * .14;
  const blue = [cx + w * .13, base - lead * h * .16, sc * (1 - lead * .25)], yel = [cx - w * .13, base + lead * h * .16, sc * (1 + lead * .25)];
  (lead > 0 ? [[yel, '#ffcc33'], [blue, '#3a7aff']] : [[blue, '#3a7aff'], [yel, '#ffcc33']]).forEach(([[px, py, s], c]) => car(c, px, py, s));
  g.fillStyle = 'rgba(10,8,20,.7)'; rr(g, x + w * .03, y + h * .04, w * .26, h * .13, 8); g.fill(); g.fillStyle = '#fff'; g.font = `700 ${Math.round(h * .07)}px "JetBrains Mono"`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(r.lap || 'VOLTA 3/3', x + w * .05, y + h * .105);
  if (r.banner) { const bk = r.bannerK ?? 1; g.save(); g.globalAlpha = bk; g.fillStyle = 'rgba(10,8,20,.75)'; g.fillRect(x, y + h * .28, w, h * .2); g.fillStyle = '#ffcc33'; g.font = `italic 800 ${Math.round(h * .16)}px "Barlow Condensed"`; g.textAlign = 'center'; g.fillText(r.banner, cx, y + h * .385); g.restore(); }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
}
// ——————————————————— "Sábados": the places ———————————————————
// 1) the front door: she arrives with the backpack and her controller; his shoulder in the foreground
function doorway(t, lt) {
  const z = lerp(1, 1.08, eIO(seg(lt, 0, 3.4)));
  g.fillStyle = '#cdb495'; g.fillRect(0, 0, W, H);
  cam(z, 540, 1000, () => {
    layer(() => {
      g.fillStyle = lin(g, 0, 0, 0, 1760, [[0, '#ecdac0'], [1, '#cdb495']]); g.fillRect(-120, 0, W + 240, 1760); texture(g, -120, 0, W + 240, 1760, .08);
      // coat hooks with a coat and a scarf (left), a key bowl on a little shelf (right)
      g.fillStyle = '#6a4a34'; g.fillRect(40, 600, 200, 14); [[70, '#8a4a3a'], [170, '#3a5a7a']].forEach(([x, c]) => { g.fillStyle = lin(g, x - 50, 0, x + 50, 0, [[0, mixc(c, '#000000', .25)], [1, c]]); rr(g, x - 46, 614, 92, 380, 30); g.fill(); });
      g.fillStyle = '#e8b84a'; rr(g, 200, 614, 26, 260, 10); g.fill();
      g.fillStyle = '#6a4a34'; g.fillRect(860, 900, 200, 14); g.fillStyle = '#c87a4a'; g.beginPath(); g.ellipse(940, 890, 50, 16, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d8c070'; g.fillRect(920, 872, 30, 10);
      // the frame and the landing outside (cool light)
      g.fillStyle = '#4a3a30'; g.fillRect(290, 330, 500, 1430);
      g.fillStyle = lin(g, 0, 350, 0, 1760, [[0, '#b7c4d6'], [1, '#7a8aa2']]); g.fillRect(310, 350, 460, 1410);
      g.strokeStyle = 'rgba(40,50,70,.5)'; g.lineWidth = 8; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(330, 900 + i * 60); g.lineTo(560, 760 + i * 60); g.stroke(); }
      g.fillStyle = '#5a6a82'; g.fillRect(310, 1500, 460, 260); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(310, 1520 + i * 50); g.lineTo(770, 1520 + i * 50); g.stroke(); }
      // the open door leaf (perspective)
      g.fillStyle = lin(g, 770, 0, 960, 0, [[0, '#7a5236'], [1, '#5a3a24']]); g.beginPath(); g.moveTo(770, 350); g.lineTo(960, 280); g.lineTo(960, 1830); g.lineTo(770, 1760); g.fill();
      g.fillStyle = '#d8c090'; g.beginPath(); g.arc(800, 1060, 12, 0, 7); g.fill();
    }, { blur: 2.5 });
    g.fillStyle = lin(g, 0, 1760, 0, H, [[0, '#a8744a'], [1, '#7a5030']]); g.fillRect(-120, 1760, W + 240, 400);
    g.fillStyle = '#6a3a3a'; rr(g, 330, 1770, 420, 70, 10); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 540, 1100, 40, 700, [[0, 'rgba(180,200,255,.16)'], [1, 'rgba(180,200,255,0)']]); g.fillRect(0, 300, W, 1600); g.restore();
    soft(() => standSide(g, 540, 1790, .62, LEO8, { t, pad: true, bag: '#ff5a7a' }))();
  });
  // his shoulder and arm in the foreground (over-the-shoulder, out of focus)
  layer(() => { g.fillStyle = lin(g, 860, 0, 1180, 0, [[0, PAI.top], [1, mixc(PAI.top, '#000000', .4)]]); g.beginPath(); g.ellipse(1080, 1500, 230, 620, -.08, 0, 7); g.fill(); g.fillStyle = mixc(PAI.hair, '#000000', .1); g.beginPath(); g.ellipse(1100, 760, 150, 170, 0, 0, 7); g.fill(); }, { blur: 14 });
  push('door', 'Leonor à porta com a mochila e o comando', 300, 900, 780, 1800);
}
// 2) the calendar on the fridge: Saturdays circled (marker + a controller sticker), days crossed out, cancelled, blank
const MES = { abr19: { name: 'ABRIL 2019', off: 0, days: 30 }, out22: { name: 'OUTUBRO 2022', off: 5, days: 31 }, jan23: { name: 'JANEIRO 2023', off: 6, days: 31 }, jun24: { name: 'JUNHO 2024', off: 5, days: 30 }, dez25: { name: 'DEZEMBRO 2025', off: 0, days: 31 } };
const cellXY = (M, d) => { const i = M.off + d - 1; return [170 + (i % 7) * 110, 640 + Math.floor(i / 7) * 135]; };
function calendar(t, lt, o) {
  g.fillStyle = lin(g, 0, 0, W, 0, [[0, '#d3d8de'], [.5, '#f1f3f5'], [1, '#c9cfd6']]); g.fillRect(0, 0, W, H);
  g.fillStyle = '#aab1ba'; rr(g, 30, 260, 34, 760, 17); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, 36, 270, 8, 740, 4); g.fill();
  cam(o.z || 1, o.fx || 540, o.fy || 960, () => {
    // magnets and a child's drawing at the bottom
    [[200, 360, '#ff5a7a'], [880, 340, '#3ac8ff'], [980, 1500, '#ffd24a']].forEach(([x, y, c]) => { blobDot(x, y, 26, c); });
    g.save(); g.translate(270, 1650); g.rotate(-.06); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-150, -110, 310, 230); g.fillStyle = '#fffdf6'; g.fillRect(-160, -120, 310, 230);
    g.strokeStyle = '#3a7aff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(-60, -40, 24, 0, 7); g.moveTo(-60, -16); g.lineTo(-60, 50); g.moveTo(-90, 10); g.lineTo(-30, 10); g.stroke();
    g.strokeStyle = '#ffcc33'; g.beginPath(); g.arc(40, -10, 16, 0, 7); g.moveTo(40, 6); g.lineTo(40, 54); g.moveTo(20, 26); g.lineTo(60, 26); g.stroke();
    g.fillStyle = '#ff3d8b'; heart(g, -10, -70, .5); blobDot(-150, -110, 18, '#4ec9a0'); g.restore();
    // the calendar
    const M = MES[o.month]; g.save(); g.translate(540, 960); g.rotate(-.015); g.translate(-540, -960);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(150, 440, 800, 1000); g.fillStyle = '#fffaf0'; g.fillRect(140, 425, 800, 1000); texture(g, 140, 425, 800, 1000, .06);
    for (let i = 0; i < 9; i++) { g.fillStyle = '#9a9aa6'; g.beginPath(); g.arc(200 + i * 85, 425, 10, 0, 7); g.fill(); }
    g.fillStyle = '#23305a'; g.font = '900 56px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(o.title || M.name, 540, 520);
    g.font = '700 30px Outfit'; ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach((d, i) => { g.fillStyle = i === 5 ? '#c0503a' : '#6a6a7a'; g.fillText(d, 192 + i * 110, 590); });
    g.strokeStyle = 'rgba(40,40,60,.12)'; g.lineWidth = 2; for (let r = 0; r <= 6; r++) { g.beginPath(); g.moveTo(170, 605 + r * 135); g.lineTo(940, 605 + r * 135); g.stroke(); }
    g.textAlign = 'left'; g.font = '700 30px Outfit';
    for (let d = 1; d <= M.days; d++) { const [x, y] = cellXY(M, d); g.fillStyle = (M.off + d - 1) % 7 === 5 ? '#c0503a' : '#3a3a4a'; g.fillText(String(d), x + 8, y + 2); }
    let pen = null;
    // circles (cyan marker) + a little controller sticker
    for (const [d, t0] of o.circ || []) { const k = clamp((lt - t0) / .55); if (k <= 0) continue; const [x, y] = cellXY(M, d), cx = x + 22, cy = y + 6;
      g.save(); g.strokeStyle = '#00a8c8'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.ellipse(cx, cy - 4, 44, 40, -.1, -1.8, -1.8 + 6.6 * eOut(k)); g.stroke(); g.restore();
      if (k < 1) pen = [cx + Math.cos(-1.8 + 6.6 * eOut(k)) * 44, cy - 4 + Math.sin(-1.8 + 6.6 * eOut(k)) * 40, '#00a8c8'];
      if (k >= 1) { const sk = spring(clamp((lt - t0 - .55) / .4)); g.save(); g.translate(cx + 40, cy + 34); g.scale(sk, sk); g.rotate(-.2); g.fillStyle = '#fff'; rr(g, -30, -22, 60, 44, 10); g.fill(); pad(g, 0, 0, .22, {}); g.restore(); }
      if (o.glow === d) { const pk = .5 + .5 * Math.sin(t * 5); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(0,200,230,${.12 + .1 * pk})`; g.beginPath(); g.ellipse(cx, cy - 4, 48, 44, 0, 0, 7); g.fill(); g.restore(); } }
    // pencil crosses (the days he counted)
    for (const [d, t0] of o.cross || []) { const k = clamp((lt - t0) / .28); if (k <= 0) continue; const [x, y] = cellXY(M, d); g.save(); g.strokeStyle = '#4a4a58'; g.lineWidth = 5; g.lineCap = 'round';
      const a = clamp(k * 2), b = clamp(k * 2 - 1); g.beginPath(); g.moveTo(x - 2, y - 38); g.lineTo(x - 2 + 50 * a, y - 38 + 54 * a); if (b > 0) { g.moveTo(x + 48, y - 38); g.lineTo(x + 48 - 50 * b, y - 38 + 54 * b); } g.stroke(); g.restore();
      if (k < 1) pen = [b > 0 ? x + 48 - 50 * b : x - 2 + 50 * a, b > 0 ? y - 38 + 54 * b : y - 38 + 54 * a, '#4a4a58']; }
    // cancelled Saturdays (red strike)
    for (const [d, t0] of o.cancel || []) { const k = eOut(clamp((lt - t0) / .35)); if (k <= 0) continue; const [x, y] = cellXY(M, d); g.save(); g.strokeStyle = '#d8323a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 20, y + 30); g.lineTo(x - 20 + 84 * k, y + 30 - 76 * k); g.stroke(); g.restore(); if (k < 1) pen = [x - 20 + 84 * k, y + 30 - 76 * k, '#d8323a']; }
    if (pen) { g.save(); g.translate(pen[0], pen[1]); g.rotate(.7); g.fillStyle = pen[2] === '#4a4a58' ? '#f2c230' : pen[2]; g.fillRect(-12, -300, 24, 270); g.fillStyle = '#e8c89a'; g.beginPath(); g.moveTo(-12, -30); g.lineTo(12, -30); g.lineTo(0, 0); g.fill(); g.restore(); }
    g.restore();
  });
  // page flip (blank months): the old page lifts away from the top
  if (o.flip != null && o.flip < 1) { const k = eIO(o.flip); g.save(); g.fillStyle = `rgba(255,250,240,${1 - k})`; g.translate(540, 425); g.scale(1, 1 - k); g.fillRect(-400, 0, 800, 1000); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 300, 200, 20, 1200, [[0, 'rgba(255,230,190,.16)'], [1, 'rgba(255,230,190,0)']]); g.fillRect(0, 0, W, H); g.restore();
  push('cal', (o.title || MES[o.month].name), 160, 440, 920, 540);
}
function blobDot(x, y, r, c) { g.save(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(x + 4, y + 6, r, 0, 7); g.fill(); g.fillStyle = rad(g, x - r * .3, y - r * .3, 2, r * 1.2, [[0, mixc(c, '#ffffff', .35)], [1, mixc(c, '#000000', .25)]]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }
// 3) her room at 15: plans, the phone
function teenBed(t, lt) {
  const d = lt * 20;
  g.save(); g.translate(-d * .3, 0);
  layer(() => {
    g.fillStyle = lin(g, 0, 0, 0, 1300, [[0, '#3e3858'], [1, '#2a2640']]); g.fillRect(-60, 0, W + 120, 1300); texture(g, -60, 0, W + 120, 1300, .07);
    [[110, 330, 170, 230, '#ff5aa0'], [330, 300, 140, 190, '#5ad8ff']].forEach(([x, y, w, h, c]) => { g.fillStyle = '#1a1626'; g.fillRect(x - 8, y - 8, w + 16, h + 16); g.fillStyle = lin(g, x, y, x + w, y + h, [[0, c], [1, mixc(c, '#000000', .5)]]); g.fillRect(x, y, w, h); });
    g.save(); g.shadowColor = '#b86bff'; g.shadowBlur = 30; g.fillStyle = '#c890ff'; g.fillRect(-60, 220, W + 120, 6); g.restore();
    g.fillStyle = '#121830'; rr(g, 700, 300, 280, 360, 8); g.fill(); g.fillStyle = '#f4f0dc'; g.beginPath(); g.arc(900, 380, 16, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,220,140,${.5 + (i % 3) * .15})`; g.fillRect(720 + (i * 47) % 240, 470 + (i * 31) % 160, 14, 18); }
    g.fillStyle = '#5a4a3a'; rr(g, 700, 300, 280, 360, 8); g.lineWidth = 14; g.strokeStyle = '#4a3a2e'; g.stroke();
    g.fillStyle = '#2a2438'; g.fillRect(60, 760, 260, 14); [[70, '#ff8fb0'], [100, '#7ad8ff'], [130, '#ffd24a'], [160, '#9a7aff']].forEach(([x, c]) => { g.fillStyle = c; g.fillRect(x, 680, 24, 80); });
    g.fillStyle = '#c0a0e0'; rr(g, 230, 690, 70, 70, 10); g.fill();
  }, { blur: 5 });
  g.fillStyle = '#2e2a44'; g.fillRect(-60, 1300, W + 120, 620); g.restore();
  g.save(); g.translate(-d * .6, 0);
  g.fillStyle = '#4a3f6a'; rr(g, 80, 1160, 960, 360, 30); g.fill(); g.fillStyle = '#ece4f2'; rr(g, 100, 1110, 920, 110, 40); g.fill(); g.fillStyle = lin(g, 0, 1190, 0, 1480, [[0, '#8a6ac0'], [1, '#5a3a90']]); rr(g, 90, 1190, 940, 300, 40); g.fill();
  g.fillStyle = '#f4ecf8'; rr(g, 760, 1060, 220, 110, 40); g.fill();
  // the jacket and a bag ready to go out
  g.fillStyle = '#c85a4a'; rr(g, 820, 1240, 180, 150, 30); g.fill(); g.fillStyle = '#2a2a3a'; rr(g, 880, 1180, 100, 90, 20); g.fill();
  soft(() => sitSide(g, 360, 1520, .8, LEO15, { phone: true, glow: 1, look: .6 }))();
  g.restore();
  g.fillStyle = 'rgba(10,16,40,.25)'; g.fillRect(0, 0, W, H);
}
// 4) the phone (a chat): frame from the style kit; msgs [{ me, text, t0 }], card { t0 }, typing [a, b]
function phone(t, lt, C) {
  g.fillStyle = '#0b0912'; g.fillRect(0, 0, W, H);
  const k = eOut(seg(lt, 0, .45)), s = lerp(.55, 1, k);
  g.save(); g.translate(540, 835); g.scale(s * .74, s * .74); g.translate(-540, -980);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 80; g.shadowOffsetY = 30; g.fillStyle = lin(g, 60, 0, 1020, 0, [[0, '#4a4656'], [.5, '#22202a'], [1, '#4a4656']]); rr(g, 50, 110, 980, 1740, 120); g.fill(); g.restore();
  g.fillStyle = '#3a3644'; g.fillRect(40, 420, 14, 120); g.fillRect(40, 570, 14, 120); g.fillRect(1026, 480, 14, 180);
  g.fillStyle = '#05040a'; rr(g, 66, 126, 948, 1708, 106); g.fill();
  g.save(); rr(g, 84, 144, 912, 1672, 92); g.clip(); g.fillStyle = lin(g, 0, 144, 0, 1816, [[0, '#14111e'], [1, '#0c0a14']]); g.fillRect(84, 144, 912, 1672);
  g.globalAlpha = .05; g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(120 + (i * 137) % 860, 420 + (i * 251) % 1300, 18, 0, 7); g.stroke(); } g.globalAlpha = 1; g.restore();
  g.fillStyle = '#000'; rr(g, 430, 162, 220, 62, 31); g.fill(); g.fillStyle = '#1a2230'; g.beginPath(); g.arc(612, 193, 12, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.font = '700 36px Outfit'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(C.clock, 160, 196);
  g.fillRect(830, 200, 6, 10); g.fillRect(840, 194, 6, 16); g.fillRect(850, 188, 6, 22); g.strokeStyle = '#fff'; g.lineWidth = 3; rr(g, 880, 184, 62, 28, 8); g.stroke(); g.fillRect(886, 190, 40, 16); g.fillRect(944, 192, 4, 12);
  g.fillStyle = '#1c1828'; g.fillRect(84, 236, 912, 114);
  g.fillStyle = C.col; g.beginPath(); g.arc(190, 293, 40, 0, 7); g.fill(); g.fillStyle = '#0b0716'; g.font = '800 40px Outfit'; g.textAlign = 'center'; g.fillText(C.init, 190, 296);
  const typing = C.typing && lt > C.typing[0] && lt < C.typing[1];
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 44px Outfit'; g.fillText(C.name, 255, 276); g.fillStyle = '#9a90b8'; g.font = '600 28px Outfit'; g.fillText(typing ? 'a escrever…' : 'online', 255, 318);
  const bub = (y, txt, me, a = 1, w = 600) => { g.save(); g.globalAlpha = a; g.font = '600 38px Outfit'; const lines = wrap(txt, w - 60); const h = 40 + lines.length * 50; const x = me ? 940 - w : 140;
    g.fillStyle = me ? '#3a2e58' : '#262236'; rr(g, x, y, w, h, 30); g.fill(); g.fillStyle = '#fff'; g.textBaseline = 'top'; lines.forEach((L, i) => g.fillText(L, x + 30, y + 22 + i * 50)); g.restore(); return y + h + 24; };
  const label = (y, txt) => { g.fillStyle = '#6a6286'; g.font = '600 28px "JetBrains Mono"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 540, y); g.textAlign = 'left'; return y + 60; };
  let y = 420;
  for (const m of C.msgs) { if (m.label) { y = label(y, m.label); continue; } if (lt < m.t0) continue; y = bub(y, m.text, m.me, (m.dim ? .5 : 1) * eOut(seg(lt, m.t0, m.t0 + .25)), m.w || Math.min(700, 120 + m.text.length * 19));
    if (m.card) { const ck = eOut(seg(lt, m.t0, m.t0 + .35)); g.save(); g.globalAlpha = ck; g.translate(0, (1 - ck) * 40);
      g.fillStyle = '#16122a'; rr(g, 140, y, 680, 400, 30); g.fill(); g.strokeStyle = CYAN; g.lineWidth = 3; g.stroke();
      if (LOGO) { g.save(); g.beginPath(); g.arc(215, y + 75, 44, 0, 7); g.clip(); g.drawImage(LOGO, 170, y + 30, 90, 90); g.restore(); }
      g.textBaseline = 'alphabetic'; g.fillStyle = CYAN; g.font = '700 26px "JetBrains Mono"'; g.fillText('RESERVA CONFIRMADA', 280, y + 62); g.fillStyle = '#fff'; g.font = '700 42px Outfit'; g.fillText('Pixel Zone', 280, y + 104);
      g.fillStyle = '#d8d0f0'; g.font = '600 34px Outfit'; g.fillText('PS5 · Estação 1', 170, y + 190); g.fillText('Sábado 14 MAR · 15:00', 170, y + 240);
      g.fillStyle = '#ffffff'; g.font = '700 34px Outfit'; g.fillText('3 horas · Copo Gamer de oferta', 170, y + 300);
      g.fillStyle = MAG; g.font = '600 26px "JetBrains Mono"'; g.fillText('pixelzone.pt', 170, y + 360); g.restore(); y += 430; } }
  if (typing) { g.fillStyle = '#262236'; rr(g, 140, y, 150, 80, 30); g.fill(); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,255,255,${.4 + .6 * (Math.floor(lt * 6 + i) % 3 === 0)})`; g.beginPath(); g.arc(180 + i * 34, y + 40, 9, 0, 7); g.fill(); } }
  g.fillStyle = '#1c1828'; rr(g, 110, 1690, 860, 90, 45); g.fill(); g.fillStyle = '#6a6286'; g.font = '600 34px Outfit'; g.textBaseline = 'middle'; g.fillText('Mensagem', 160, 1736);
  g.save(); rr(g, 66, 126, 948, 1708, 106); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(g, 0, 126, 700, 900, [[0, 'rgba(255,255,255,.07)'], [.5, 'rgba(255,255,255,0)']]); g.fillRect(66, 126, 948, 1708); g.restore();
  g.restore(); g.textBaseline = 'alphabetic';
}
// 5) the drawer: her controller with the "L" sticker, among cables and old papers
function drawer(t, lt) {
  const z = lerp(1.0, 1.2, eIO(seg(lt, 0, 2.2)));
  g.fillStyle = '#2a1c14'; g.fillRect(0, 0, W, H);
  cam(z, 540, 1000, () => {
    g.fillStyle = lin(g, 0, 360, 0, 1620, [[0, '#8a5a3a'], [1, '#5a3822']]); rr(g, 70, 340, 940, 1280, 22); g.fill();
    g.fillStyle = '#3a2618'; rr(g, 110, 380, 860, 1200, 12); g.fill();
    g.fillStyle = lin(g, 0, 380, 0, 560, [[0, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(110, 380, 860, 180);
    g.save(); g.translate(330, 640); g.rotate(.12); g.fillStyle = '#efe6d2'; g.fillRect(-150, -110, 300, 210); g.fillStyle = 'rgba(60,60,80,.25)'; for (let i = 0; i < 6; i++) g.fillRect(-120, -80 + i * 30, 220 - (i % 3) * 40, 6); g.restore();
    g.save(); g.translate(780, 1380); g.rotate(-.2); g.fillStyle = '#e8e4ee'; rr(g, -60, -40, 120, 80, 12); g.fill(); g.fillStyle = '#b8b4c0'; g.fillRect(-14, -70, 8, 30); g.fillRect(6, -70, 8, 30); g.restore();
    g.lineCap = 'round'; [['#16161c', 12, [[150, 1450], [400, 1200], [700, 1550], [930, 1300]]], ['#e8e8f0', 8, [[160, 900], [500, 820], [620, 1240], [940, 760]]]].forEach(([c, w, p]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...p[0]); g.bezierCurveTo(...p[1], ...p[2], ...p[3]); g.stroke(); });
    [[250, 1180], [280, 1210]].forEach(([x, y]) => { g.fillStyle = '#d8a040'; rr(g, x, y, 70, 26, 8); g.fill(); });
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; g.shadowOffsetY = 12; pad(g, 560, 1040, 1.35, { rot: -.22 }); g.restore();
    g.save(); g.translate(560, 1040); g.rotate(-.22); g.fillStyle = '#4ec9a0'; rr(g, -40, -70, 80, 50, 12); g.fill(); g.fillStyle = '#fff'; g.font = '900 38px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('L', 0, -44); g.restore();
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,240,220,${.06 + (i % 4) * .03})`; g.beginPath(); g.arc(130 + (i * 173) % 820, 400 + (i * 291) % 1150, 2 + (i % 3), 0, 7); g.fill(); }
  });
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 240, 260, 20, 1300, [[0, 'rgba(255,220,170,.22)'], [1, 'rgba(255,220,170,0)']]); g.fillRect(0, 0, W, H); g.restore();
}
// 6) the father alone at night on the sofa; the phone lights up
function fatherNight(t, lt, glow) {
  const d = lt * 20;
  g.save(); g.translate(-d * .3, 0);
  layer(() => {
    g.fillStyle = lin(g, 0, 0, 0, 1250, [[0, '#262c4a'], [1, '#181d34']]); g.fillRect(-60, 0, W + 140, 1250); texture(g, -60, 0, W + 140, 1250, .07);
    g.fillStyle = '#0c1026'; rr(g, 640, 260, 300, 420, 10); g.fill(); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(255,210,130,${.4 + (i % 3) * .2})`; g.fillRect(660 + (i * 53) % 250, 420 + (i * 37) % 230, 12, 16); }
    g.strokeStyle = '#3a3a52'; g.lineWidth = 14; g.strokeRect(640, 260, 300, 420); g.fillStyle = '#3a3a52'; g.fillRect(783, 260, 14, 420);
    // the photo on the wall: him and her, small, years ago
    g.save(); g.translate(270, 450); g.rotate(-.03); g.fillStyle = '#3a2e28'; g.fillRect(-120, -100, 240, 200); g.fillStyle = lin(g, 0, -88, 0, 88, [[0, '#f0c890'], [1, '#c07a50']]); g.fillRect(-106, -86, 212, 172);
    g.fillStyle = '#4a3a4a'; g.beginPath(); g.ellipse(-28, -10, 30, 34, 0, 0, 7); g.fill(); g.fillRect(-60, 24, 64, 70); g.beginPath(); g.ellipse(40, 14, 20, 22, 0, 0, 7); g.fill(); g.fillRect(20, 38, 40, 50); g.restore();
    g.strokeStyle = '#3a3030'; g.lineWidth = 6; g.beginPath(); g.moveTo(1000, 1050); g.lineTo(1000, 760); g.stroke(); g.fillStyle = '#5a5044'; g.beginPath(); g.moveTo(940, 780); g.lineTo(1060, 780); g.lineTo(1040, 700); g.lineTo(960, 700); g.fill();
  }, { blur: 5 });
  g.fillStyle = '#141828'; g.fillRect(-60, 1250, W + 140, 680); g.restore();
  g.save(); g.translate(-d * .6, 0);
  g.fillStyle = lin(g, 0, 1000, 0, 1500, [[0, '#4a5670'], [1, '#323c52']]); rr(g, 120, 1040, 860, 460, 60); g.fill(); g.fillStyle = '#56627c'; rr(g, 140, 1260, 820, 140, 40); g.fill();
  soft(() => sitSide(g, 420, 1640, .9, PAI26, { phone: true, glow, look: .6 }))();
  g.restore();
  g.fillStyle = 'rgba(6,10,28,.3)'; g.fillRect(0, 0, W, H);
  if (glow > .5) { const k = eOut(seg(lt, 2.0, 2.35)); g.save(); g.globalAlpha = k; g.translate(600, 830 - 20 * (1 - k)); g.fillStyle = 'rgba(20,18,30,.92)'; rr(g, -40, -50, 400, 100, 26); g.fill(); g.fillStyle = CYAN; g.beginPath(); g.arc(10, 0, 26, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '700 34px Outfit'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText('Leonor', 54, -12); g.fillStyle = '#c8c0dc'; g.font = '600 26px Outfit'; g.fillText('Nova mensagem', 54, 22); g.restore(); g.textBaseline = 'alphabetic'; }
}
// 7) the Copo Gamer (the client's own product image) on the Pixel Zone, out of focus behind
function copoClose(t, lt) {
  layer(() => cam(1.25, 545, 900, () => pixelZone(t, { race: true })), { blur: 12 });
  g.fillStyle = 'rgba(5,4,12,.35)'; g.fillRect(0, 0, W, H);
  const e = eOut(seg(lt, 0, .45)), k = spring(seg(lt, 0, .55));
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 540, 880, 40, 560, [[0, 'rgba(0,160,255,.35)'], [1, 'rgba(0,160,255,0)']]); g.fillRect(0, 300, W, 1200); g.restore();
  if (COPO) { const h = 860, w = h * COPO.width / COPO.height; g.save(); g.globalAlpha = e; g.translate(540, 870 + (1 - e) * 60); g.rotate(Math.sin(t * 1.2) * .02); g.scale(lerp(.9, 1, k), lerp(.9, 1, k)); g.drawImage(COPO, -w / 2, -h / 2, w, h); g.restore(); }
  const lk = eOut(seg(lt, .45, .85)); g.save(); g.globalAlpha = lk; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '700 34px "JetBrains Mono"'; g.fillStyle = CYAN; g.fillText('RESERVA DE 3 HORAS', 540, 300 + (1 - lk) * 14);
  g.font = '900 60px Montserrat'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.fillText('Copo Gamer de oferta', 540, 372 + (1 - lk) * 14); g.restore();
  if (lk > .99) push('copo', 'RESERVA DE 3 HORAS Copo Gamer de oferta', 190, 260, 890, 390);
}
function wrap(text, maxW) { const ws = text.split(' '), L = []; let c = ''; for (const w of ws) { const n = c ? c + ' ' + w : w; if (g.measureText(n).width > maxW && c) { L.push(c); c = w; } else c = n; } if (c) L.push(c); return L; }
// —— the Pixel Zone (illustrated, after the real room: cloud ceiling, pink LED, two TVs, red/blue bags) ——
function pixelZone(t, o = {}) {
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#120e22'], [1, '#07060e']]); g.fillRect(0, 0, W, H);
  layer(() => {
  for (let i = 0; i < 60; i++) { const x = (i * 97) % 1180 - 50, y = 60 + (i * 53) % 260; g.fillStyle = ['#cfe8ff', '#9ad6ff', '#e8f4ff', '#7ab8ff'][i % 4]; g.globalAlpha = .9; g.beginPath(); g.ellipse(x, y, 90, 60, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.save(); g.shadowColor = MAG; g.shadowBlur = 40; g.fillStyle = MAG; g.fillRect(0, 360, W, 10); g.restore();
  for (const [x, sc] of [[60, 0], [580, 1]]) { g.fillStyle = '#0c0c12'; rr(g, x, 520, 440, 270, 10); g.fill();
    g.save(); g.beginPath(); g.rect(x + 12, 532, 416, 246); g.clip(); g.fillStyle = sc ? '#1a6a3a' : '#2a1a5a'; g.fillRect(x + 12, 532, 416, 246);
    if (o.race) race(t + sc * .3, x + 12, 532, 416, 246, { lead: Math.sin(t * 1.1 + sc) * .5, lap: sc ? 'J2' : 'J1' });
    else if (sc) { g.fillStyle = '#2a8a4a'; for (let i = 0; i < 416; i += 52) g.fillRect(x + 12 + i, 532, 26, 246); g.fillStyle = '#fff'; g.fillRect(x + 218, 532, 4, 246); g.beginPath(); g.arc(x + 220 + Math.sin(t * 2) * 140, 650 + Math.sin(t * 3.1) * 60, 8, 0, 7); g.fill(); }
    else { for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff4a8a', '#4ae0ff', '#ffd24a'][i % 3]; g.fillRect(x + 40 + i * 64, 700 - ((t * 80 + i * 40) % 140), 30, 30); } }
    g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x + 220, 650, 20, 420, [[0, sc ? 'rgba(80,255,150,.22)' : 'rgba(170,90,255,.22)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - 200, 300, 840, 800); g.restore(); }
  }, { blur: o.people ? 2.5 : 0 });
  if (false) { const s = o.score; g.fillStyle = 'rgba(8,6,16,.85)'; rr(g, 620, 610, 360, 64, 14); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px JetBrains Mono'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`MÃE ${s[0]} × INÊS ${s[1]}`, 800, 644); g.textAlign = 'left'; }
  g.fillStyle = '#1a1626'; g.fillRect(0, 1180, W, H - 1180); g.fillStyle = '#0e0c16'; g.beginPath(); g.moveTo(0, 1180); g.lineTo(W, 1180); g.lineTo(W, 1260); g.lineTo(0, 1260); g.fill();
  const bag = (x, y, c) => { g.fillStyle = rad(g, x - 60, y - 60, 10, 260, [[0, mixc(c, '#ffffff', .25)], [1, mixc(c, '#000000', .45)]]); g.beginPath(); g.ellipse(x, y, 230, 120, 0, 0, 7); g.fill(); };
  bag(330, 1640, '#d82a2a'); bag(760, 1640, '#2a4ad8'); bag(120, 1500, '#2a4ad8');
  if (o.duo) { soft(() => sitBack(g, 330, 1600, .97, PAI26, { t, turn: o.paiTurn || 0, noShadow: true }))(); soft(() => sitBack(g, 760, 1610, .9, LEO18, { t: t + 1, turn: -(o.leoTurn || 0), noShadow: true }))();
    g.save(); g.fillStyle = '#16121f'; g.beginPath(); g.ellipse(545, 1760, 120, 34, 0, 0, 7); g.fill(); g.fillRect(535, 1760, 20, 160); g.strokeStyle = 'rgba(255,0,200,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(545, 1760, 120, 34, 0, Math.PI, 7); g.stroke(); g.restore();
    if (COPO) { const ch = 330, cw = ch * COPO.width / COPO.height; g.drawImage(COPO, 545 - cw / 2, 1770 - ch, cw, ch); } }
  if (o.people) { soft(() => sitBack(g, 330, 1600, .95, MAE, { t, turn: o.momTurn || 0, noShadow: true }))(); soft(() => sitBack(g, 760, 1600, .95, INES26, { t: t + 1, turn: -(o.inesTurn || 0), noShadow: true }))(); }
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
const TX = []; const push = (id, text, x0, y0, x1, y1) => TX.push({ id, text, x0, y0, x1, y1 });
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
function moral(t, T0) {
  g.fillStyle = '#f4efe6'; g.fillRect(0, 0, W, H);
  const words = MORAL.map(([w, dt]) => ({ w, t: T0 + dt })), FILL = T0 + MORAL[MORAL.length - 1][1] + .3;
  g.font = '900 80px Montserrat'; g.textBaseline = 'alphabetic';
  const rows = [], maxW = 720; let cur = [], cw = 0; for (const o of words) { const w = g.measureText(o.w + ' ').width; if (cw + w > maxW && cur.length) { rows.push(cur); cur = []; cw = 0; } cur.push({ ...o, ww: w }); cw += w; } rows.push(cur);
  const y0 = 860 - (rows.length - 1) * 56;
  rows.forEach((r, j) => { const rw = r.reduce((s, o) => s + o.ww, 0); let x = 540 - rw / 2; for (const o of r) { const k = spring(seg(t, o.t - .05, o.t + .35)), a = clamp((t - o.t + .05) / .12); if (a > 0) { const sc = lerp(.9, 1, k), y = y0 + j * 104;
        g.save(); g.globalAlpha = a; g.translate(x + o.ww / 2, y - 30); g.scale(sc, sc); g.filter = `blur(${(1 - k) * 6}px)`;
        if (o.w === MORAL[MORAL.length - 1][0]) { const fillK = seg(t, FILL, FILL + .5); g.fillStyle = MAG; g.textAlign = 'center'; g.fillText(o.w, 0, 30);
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
function endCard(t, T0) {
  const lt = t - T0 - .3, lt0 = t - T0, CX = 540; g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#141a2e'], [1, '#0a1430']]); g.fillRect(0, 0, W, H);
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
  g.fillStyle = '#fff'; g.font = '900 42px Montserrat'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Marca o teu pai', 0, 3);
  g.restore(); g.save(); g.globalAlpha = clamp(d); g.fillStyle = '#9aa4c8'; g.font = '600 26px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText('PIXELZONE.PT · CALDAS DA RAINHA', CX, 1360); g.restore();
  if (lt > .7) push('end1', 'SAI DO SOFÁ.', 210, 300, 870, 720); if (lt > 2.2) push('end2', 'O JOGO É AQUI.', 210, 1010, 870, 1120); if (lt > 3.3) push('end3', 'Marca o teu pai', 290, 1184, 790, 1276);
}

// ——————————————————— v2: the two of them together ———————————————————
// the sofa seen from the front (the TV is behind the camera and lights their faces). tod: day | night | pz (bean bags at the Pixel Zone)
// o.kid / o.dad: options for sitFront; o.blanket 0..1; o.copo: the Copo Gamer on a little table in front
const KX = 430, DX = 690, seatY = tod => tod === 'pz' ? [1330, 1345] : [1300, 1312]; // [dad, kid] hip line
const kidPad = (tod, ks = .68) => [KX + 40 * ks, seatY(tod)[1] - 150 * ks], kidHead = (tod, ks = .68) => [KX + 10, seatY(tod)[1] - 600 * ks], dadRest = tod => [DX - 59, seatY(tod)[0] - 133];
const blanketTop = b => lerp(1440, 1150, eOut(b));
function sofaFront(t, o = {}) {
  const tod = o.tod || 'day', kid = o.kidSpec || LEO8, dad = o.dadSpec || PAI, ks = o.ks || .68, ds = .95;
  g.fillStyle = tod === 'day' ? '#d9bf9f' : tod === 'night' ? '#1b1f36' : '#0c0a18'; g.fillRect(-200, -200, W + 400, H + 400);
  layer(() => {
    if (tod === 'day') {
      g.fillStyle = lin(g, 0, 0, 0, 1500, [[0, '#f1dfc6'], [1, '#d6ba98']]); g.fillRect(-200, -200, W + 400, 1700); texture(g, -200, 0, W + 400, 1500, .08);
      g.fillStyle = '#fff6e4'; rr(g, -60, 240, 260, 560, 8); g.fill(); g.fillStyle = 'rgba(255,240,210,.7)'; g.fillRect(-60, 510, 260, 10); g.fillRect(64, 240, 10, 560);
      [[430, 520, 200, 150, '#f0b070'], [680, 470, 150, 200, '#8ac0e0']].forEach(([x, y, w, h, c]) => { g.fillStyle = '#5a3e2c'; g.fillRect(x - w / 2 - 12, y - h / 2 - 12, w + 24, h + 24); g.fillStyle = lin(g, 0, y - h / 2, 0, y + h / 2, [[0, mixc(c, '#ffffff', .3)], [1, c]]); g.fillRect(x - w / 2, y - h / 2, w, h); });
      g.fillStyle = '#4a3a4a'; g.beginPath(); g.ellipse(410, 520, 26, 30, 0, 0, 7); g.fill(); g.fillRect(380, 548, 60, 46); g.beginPath(); g.ellipse(462, 540, 16, 18, 0, 0, 7); g.fill(); g.fillRect(446, 556, 32, 36);
      g.strokeStyle = '#3a3030'; g.lineWidth = 8; g.beginPath(); g.moveTo(1000, 1400); g.lineTo(1000, 560); g.stroke(); g.fillStyle = '#f4e0b0'; g.beginPath(); g.moveTo(930, 600); g.lineTo(1070, 600); g.lineTo(1040, 480); g.lineTo(960, 480); g.fill();
      g.fillStyle = '#4a8a5a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(70 + Math.cos(i) * 40, 1200 - i * 40, 70, 24, -.6 + i * .25, 0, 7); g.fill(); }
    } else if (tod === 'night') {
      g.fillStyle = lin(g, 0, 0, 0, 1500, [[0, '#2c3252'], [1, '#1a1e34']]); g.fillRect(-200, -200, W + 400, 1700); texture(g, -200, 0, W + 400, 1500, .08);
      g.fillStyle = '#0c1026'; rr(g, -40, 260, 260, 520, 8); g.fill(); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,220,150,${.4 + (i % 3) * .2})`; g.fillRect(-10 + (i * 53) % 210, 420 + (i * 41) % 300, 10, 14); }
      g.strokeStyle = '#2a2a3a'; g.lineWidth = 8; g.beginPath(); g.moveTo(1000, 1400); g.lineTo(1000, 560); g.stroke(); g.fillStyle = '#ffd890'; g.beginPath(); g.moveTo(930, 600); g.lineTo(1070, 600); g.lineTo(1040, 480); g.lineTo(960, 480); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 1000, 560, 20, 620, [[0, 'rgba(255,190,110,.35)'], [1, 'rgba(255,190,110,0)']]); g.fillRect(300, 0, 900, 1400); g.restore();
    } else {
      g.fillStyle = lin(g, 0, 0, 0, 1500, [[0, '#1c1434'], [1, '#0e0a1c']]); g.fillRect(-200, -200, W + 400, 1700);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % 1300 - 110, y = 40 + (i * 53) % 220; g.fillStyle = ['#cfe8ff', '#9ad6ff', '#e8f4ff', '#7ab8ff'][i % 4]; g.globalAlpha = .8; g.beginPath(); g.ellipse(x, y, 100, 64, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.save(); g.shadowColor = MAG; g.shadowBlur = 40; g.fillStyle = MAG; g.fillRect(-200, 330, W + 400, 10); g.shadowColor = CYAN; g.fillStyle = CYAN; g.fillRect(-200, 1180, W + 400, 6); g.restore();
      for (let i = 0; i < 5; i++) { g.fillStyle = '#241c3e'; rr(g, 60 + i * 200, 560, 160, 200, 12); g.fill(); pad(g, 140 + i * 200, 660, .4, { glow: .4 + .3 * Math.sin(t * 2 + i) }); }
    }
    // the TV light on the wall behind them
    const fl = .5 + .5 * Math.sin(t * 7) * Math.sin(t * 3.1);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 560, 1000, 40, 700, [[0, tod === 'day' ? 'rgba(120,170,255,.08)' : `rgba(90,150,255,${.14 + .08 * fl})`], [1, 'rgba(0,0,0,0)']]); g.fillRect(-200, 200, W + 400, 1500); g.restore();
  }, { blur: o.bgBlur ?? 6 });
  // floor
  g.fillStyle = tod === 'day' ? lin(g, 0, 1560, 0, 2000, [[0, '#b07c52'], [1, '#8a5c3a']]) : tod === 'night' ? '#141828' : '#0a0814'; g.fillRect(-200, 1560, W + 400, 700);
  if (tod === 'pz') { g.save(); g.globalAlpha = .5; g.strokeStyle = MAG; g.lineWidth = 3; for (let i = -6; i < 8; i++) { g.beginPath(); g.moveTo(540 + i * 60, 1560); g.lineTo(540 + i * 220, 2200); g.stroke(); } g.restore(); }
  // the sofa (or the bean bags)
  if (tod !== 'pz') { const c = tod === 'day' ? '#6a8aa0' : '#38445e';
    g.fillStyle = lin(g, 0, 900, 0, 1400, [[0, mixc(c, '#ffffff', .12)], [1, mixc(c, '#000000', .25)]]); rr(g, 150, 900, 780, 520, 70); g.fill();
    for (const x of [300, 560, 780]) { g.fillStyle = 'rgba(0,0,0,.08)'; rr(g, x - 10, 930, 20, 380, 10); g.fill(); }
    g.fillStyle = lin(g, 0, 1290, 0, 1480, [[0, mixc(c, '#ffffff', .2)], [1, mixc(c, '#000000', .15)]]); rr(g, 120, 1290, 840, 190, 40); g.fill();
    g.fillStyle = mixc(c, '#000000', .3); rr(g, 130, 1470, 820, 90, 20); g.fill(); g.fillStyle = '#3a2a20'; g.fillRect(170, 1555, 30, 30); g.fillRect(880, 1555, 30, 30);
    for (const x of [100, 980]) { g.fillStyle = lin(g, x - 70, 0, x + 70, 0, [[0, mixc(c, '#ffffff', .1)], [1, mixc(c, '#000000', .25)]]); rr(g, x - 70, 1060, 140, 470, 50); g.fill(); }
    if (tod === 'day') { g.fillStyle = '#e8b84a'; rr(g, 170, 1120, 150, 150, 30); g.fill(); }
  } else { for (const [x, c, y] of [[KX, '#3a5ad8', 1450], [DX, '#d83a5a', 1440]]) { g.fillStyle = rad(g, x - 60, y - 160, 20, 320, [[0, mixc(c, '#ffffff', .25)], [1, mixc(c, '#000000', .45)]]); g.beginPath(); g.ellipse(x, y, 230, 230, 0, 0, 7); g.fill(); } }
  const shadow = (x, y, rx) => { g.save(); g.fillStyle = rad(g, x, y, 0, rx, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.ellipse(x, y, rx, rx * .25, 0, 0, 7); g.fill(); g.restore(); };
  shadow(KX, 1570, 200); shadow(DX, 1565, 250);
  const [dy, ky] = seatY(tod);
  soft(() => sitFront(g, DX, dy, ds, dad, { t, ...(o.dad || {}) }))();
  soft(() => sitFront(g, KX, ky, ks, kid, { t: t + .6, ...(o.kid || {}) }))();
  // the blanket he pulls over her
  if (o.blanket > 0) { const k = eOut(o.blanket), top = blanketTop(o.blanket), bot = 1500; g.save(); g.fillStyle = lin(g, 0, top, 0, bot, [[0, '#e0927a'], [1, '#a85a4a']]);
    g.beginPath(); g.moveTo(KX - 170, bot); g.bezierCurveTo(KX - 190, bot - 120, KX - 150, top + 60, KX - 90, top + 20); g.quadraticCurveTo(KX + 10, top - 26 + 10 * k, KX + 120, top + 10); g.bezierCurveTo(KX + 170, top + 60, KX + 150, bot - 100, KX + 190, bot); g.quadraticCurveTo(KX, bot + 30, KX - 170, bot); g.fill();
    g.strokeStyle = 'rgba(120,40,30,.35)'; g.lineWidth = 6; g.lineCap = 'round'; for (const [a, b] of [[-90, -60], [-10, 10], [70, 90]]) { g.beginPath(); g.moveTo(KX + a, top + 40); g.quadraticCurveTo(KX + a - 20, (top + bot) / 2, KX + b, bot - 10); g.stroke(); }
    g.strokeStyle = 'rgba(255,240,220,.6)'; g.lineWidth = 8; g.beginPath(); g.moveTo(KX - 90, top + 22); g.quadraticCurveTo(KX + 10, top - 22 + 10 * k, KX + 120, top + 12); g.stroke(); g.restore(); }
  if (o.dad && o.dad.reach) handAt(g, o.dad.reach[0], o.dad.reach[1], ds);
  if (o.copo && COPO) { const cx = 950, cy = 1330; g.fillStyle = '#16121f'; g.beginPath(); g.ellipse(cx, cy, 110, 30, 0, 0, 7); g.fill(); g.fillRect(cx - 12, cy, 24, 260); g.strokeStyle = 'rgba(255,0,200,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, 110, 30, 0, Math.PI, 7); g.stroke();
    const ch = 330, cw = ch * COPO.width / COPO.height; g.drawImage(COPO, cx - cw / 2, cy + 10 - ch, cw, ch); }
  // the TV light on their faces (screen blend, flickers)
  const fl = .5 + .5 * Math.sin(t * 7) * Math.sin(t * 3.1), tvc = tod === 'pz' ? (Math.sin(t * 1.7) > 0 ? '0,229,255' : '255,0,200') : '110,170,255';
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(g, 560, 1050, 60, 620, [[0, `rgba(${tvc},${(tod === 'day' ? .06 : .16) + .06 * fl})`], [1, `rgba(${tvc},0)`]]); g.fillRect(0, 300, W, 1500); g.restore();
  if (tod === 'night') { g.fillStyle = 'rgba(8,12,30,.22)'; g.fillRect(-200, -200, W + 400, H + 400); }
}
// the toque da sorte: two fists, a small one and a big one; o.first = who reaches first, o.hit = lt of the touch; bg drawn blurred behind
function fists(t, lt, o) {
  layer(() => o.bg(), { blur: 18 }); g.fillStyle = 'rgba(8,6,18,.35)'; g.fillRect(0, 0, W, H);
  const hit = o.hit, cx = 540, cy = 960;
  const fist = (side, r, col, arrive, wait) => { // side −1 = from the left
    let k = eOut(seg(lt, arrive, hit)); if (wait) { const a = eOut(seg(lt, arrive, arrive + .5)) * .72, b = eOut(seg(lt, hit - .45, hit)); k = a + (1 - a) * b; }
    const rec = lt > hit ? Math.sin(seg(lt, hit, hit + .35) * Math.PI) * 16 : 0;
    const fx = lerp(side * 900, side * r * .98, k) + cx + side * rec, fy = cy + (side < 0 ? 18 : -6) + Math.sin(t * 3 + side) * 4;
    capsule2(fx + side * r * .5, fy + 30, fx + side * 760, fy + 300, r * 1.1, col);
    g.save(); g.translate(fx, fy); g.scale(-side, 1);
    g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, -r + 8, -r * .8 + 14, r * 2, r * 1.7, r * .55); g.fill();
    g.fillStyle = lin(g, 0, -r, 0, r, [[0, '#ffffff'], [.5, '#e4e3ea'], [1, '#a9a7b8']]); rr(g, -r, -r * .8, r * 2, r * 1.7, r * .55); g.fill();
    g.strokeStyle = 'rgba(150,146,170,.6)'; g.lineWidth = r * .05; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-r * .92, -r * .8 + i * r * .42); g.quadraticCurveTo(-r * .6, -r * .76 + i * r * .42, -r * .3, -r * .8 + i * r * .42); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-r * .2, -r * .5, r * .45, r * .14, -.1, 0, 7); g.fill(); g.restore(); };
  fist(-1, o.kr, o.kc, o.first === 'kid' ? .15 : .55, o.first === 'dad');
  fist(1, o.dr, o.dc, o.first === 'kid' ? .55 : .15, o.first === 'kid');
  if (lt > hit) { const k = seg(lt, hit, hit + .6), e = eOut(k);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, cx, cy, 0, 300, [[0, `rgba(255,255,255,${.7 * (1 - k)})`], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(0,229,255,${1 - k})`; g.lineWidth = 10 * (1 - k); g.beginPath(); g.arc(cx, cy, 60 + 320 * e, 0, 7); g.stroke();
    g.strokeStyle = `rgba(255,0,200,${.8 * (1 - k)})`; g.lineWidth = 6 * (1 - k); g.beginPath(); g.arc(cx, cy, 40 + 220 * e, 0, 7); g.stroke();
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + .2, d = 80 + 360 * e; g.fillStyle = i % 2 ? `rgba(0,229,255,${1 - k})` : `rgba(255,0,200,${1 - k})`; g.fillRect(cx + Math.cos(a) * d - 9, cy + Math.sin(a) * d - 9, 18, 18); }
    g.restore(); }
}
function capsule2(x1, y1, x2, y2, w, col) { g.save(); g.lineCap = 'round'; for (const [c, lw, ox] of [[mixc(col, '#000000', .35), w, 0], [col, w * .8, -w * .06], [mixc(col, '#ffffff', .25), w * .25, -w * .2]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1 + ox); g.lineTo(x2, y2 + ox); g.stroke(); } g.restore(); }
// ——————————————————— the timeline ———————————————————
export const SHOTS = [
  ['s1', 0, 3.4], ['s2', 3.4, 7.2], ['s3', 7.2, 12.2], ['b1', 12.2, 17.9], ['b2', 17.9, 20.6], ['s4a', 20.6, 21.3], ['s4b', 21.3, 22.0], ['s4c', 22.0, 22.7], ['s5', 22.7, 25.6], ['b3', 25.6, 28.6], ['s6', 28.6, 31.3],
  ['w22', 31.3, 32.5], ['s7', 32.5, 35.0], ['s8', 35.0, 39.0], ['s9', 39.0, 40.6], ['s10', 40.6, 42.8], ['s11', 42.8, 44.8], ['w26', 44.8, 46.0],
  ['s12', 46.0, 49.0], ['s13', 49.0, 54.4], ['s14', 54.4, 56.6], ['b4', 56.6, 59.0], ['s15', 59.0, 64.6], ['b5', 64.6, 70.0], ['blk', 70.0, 71.0], ['s16', 71.0, 75.4], ['logo', 75.4, 76.55], ['s17', 76.55, 81.65],
].map(([id, a, b]) => ({ id, a, b }));
const OUT = 81.65, CUT = SHOTS;
const shotAt = t => SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
const CAL_CROSS = { month: 'abr19', circ: [[6, -2], [20, -2]], cross: [14, 15, 16, 17, 18, 19].map((d, i) => [d, .15 + i * .3]), glow: 20, z: 1.5, fx: 540, fy: 880 };
const BLANK = ['jan23', 'jun24', 'dez25'];
const CHAT_A = { clock: '18:40', name: 'Leonor', init: 'L', col: CYAN, typing: [.05, .35], msgs: [{ me: true, text: 'Este sábado: corrida?', t0: -1 }, { me: false, text: 'Pai, este não dá. Fica para o próximo.', t0: .35 }, { me: true, text: 'Ok. Diverte-te.', t0: 3.0 }] };
const CHAT_B = { clock: '21:12', name: 'Leonor', init: 'L', col: CYAN, typing: [.2, .6], msgs: [{ me: true, text: 'Este sábado: corrida?', t0: -1, dim: true }, { me: false, text: 'Pai, este não dá. Fica para o próximo.', t0: -1, dim: true }, { me: true, text: 'Ok. Diverte-te.', t0: -1, dim: true }, { label: 'HOJE' }, { me: false, text: 'Este sábado é nosso. Reservei três horas.', t0: .6, w: 700, card: true }] };
function renderSrc(t) {
  const s = shotAt(t), lt = t - s.a;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  const duo = top => () => { sitBack(g, 400, 1560, .95, PAI, { t }); sitBack(g, 700, 1590, .64, { ...LEO8, top }, { t: t + .7 }); };
  const room = (tod, top, race) => livingRoom(t, tod, { player: duo(top), noPad: true, screen: 'race', race });
  let grainAmt = .12;
  if (s.id === 's1') doorway(t, lt);
  else if (s.id === 's2') calendar(t, lt, { month: 'abr19', circ: [[6, .5], [20, 1.7]], z: lerp(1, 1.06, eIO(seg(lt, 0, 3.8))) });
  else if (s.id === 's3') { const k = eIO(seg(lt, 0, 4.4)); cam(lerp(2.3, 1, k), 540, lerp(755, 980, k), () => room('flat', '#4ec9a0', { lead: Math.sin(t * 1.3) * .4 })); }
  else if (s.id === 'b1') { // he teaches her the buttons; "qual é o de ganhar?"; a hand on her head
    const z = lerp(1.22, 1.42, eIO(seg(lt, 0, 5.7))), press = lt < 2.4 ? eOut(seg(lt, .1, .5)) : 1 - eOut(seg(lt, 2.4, 2.8)), onHead = eOut(seg(lt, 4.15, 4.6));
    const kp = kidPad('day'), hd = kidHead('day'), rp = dadRest('day'), reach = onHead > 0 ? [lerp(kp[0], hd[0], onHead), lerp(kp[1], hd[1], onHead)] : [lerp(rp[0], kp[0], press), lerp(rp[1], kp[1], press)];
    const look = eOut(seg(lt, 2.6, 3.0)), tap = (Math.abs(lt - .7) < .15 || Math.abs(lt - 1.6) < .15) ? 1 : .2 * press;
    cam(z, 570, 1100, () => sofaFront(t, { tod: 'day', kid: { pad: { glow: tap }, tilt: .16 * look, lean: .04 * look }, dad: { reach, reachSide: -1, tilt: -.06 * (press + onHead) } })); }
  else if (s.id === 'b2') { fists(t, lt, { hit: 1.55, first: 'dad', kr: 70, dr: 100, kc: LEO8.top, dc: PAI.top, bg: () => cam(1.3, 560, 1080, () => sofaFront(t, { tod: 'day' })) }); grainAmt = .08; }
  else if (s.id === 'b3') { // she falls asleep on his shoulder; he pulls the blanket over her
    const z = lerp(1.18, 1.32, eIO(seg(lt, 0, 3))), bl = seg(lt, .4, 1.8);
    cam(z, 570, 1100, () => sofaFront(t, { tod: 'night', kid: { lean: .24, tilt: .12 }, dad: { tilt: -.1 * eOut(seg(lt, 1.6, 2.2)), reach: (() => { const r = dadRest('night'), k = eOut(seg(lt, .15, .45)); return [lerp(r[0], KX + 115, k), lerp(r[1], blanketTop(bl) + 12, k)]; })(), reachSide: -1 }, blanket: bl })); }
  else if (s.id === 'b4') { fists(t, lt, { hit: 1.75, first: 'kid', kr: 86, dr: 100, kc: LEO18.top, dc: PAI26.top, bg: () => cam(1.3, 560, 1080, () => sofaFront(t, { tod: 'pz', kidSpec: LEO18, dadSpec: PAI26, ks: .86 })) }); grainAmt = .06; }
  else if (s.id === 'b5') { // at the Pixel Zone: she rests her head on his shoulder — "já descobri qual é o botão de ganhar"
    const z = lerp(1.08, 1.24, eIO(seg(lt, 0, 5.4))), ln = eIO(seg(lt, .5, 1.4)), dt = eIO(seg(lt, 1.3, 2.0));
    cam(z, 640, 1140, () => sofaFront(t, { tod: 'pz', kidSpec: LEO18, dadSpec: PAI26, ks: .86, copo: true, kid: { lean: .19 * ln, tilt: .1 * ln, pad: { glow: .3 } }, dad: { tilt: -.12 * dt, pad: { glow: .3 } } })); grainAmt = .06; }
  else if (s.id.startsWith('s4')) { const i = { s4a: 0, s4b: 1, s4c: 2 }[s.id]; cam(1, 540, 980, () => room(['flat', 'dusk', 'flat'][i], ['#4ec9a0', '#ff8a5a', '#9a7aff'][i], { lead: [.5, -.3, .2][i] + Math.sin(t * 2) * .1 })); }
  else if (s.id === 's5') { const fk = seg(lt, .4, 1.9), lead = lerp(.55, -.45, eIO(seg(lt, 1.0, 1.9))); cam(2.25, 540, 755, () => room('flat', '#9a7aff', { lead, finish: fk, banner: lt > 1.95 ? '1.º LEONOR' : '', bannerK: eOut(seg(lt, 1.95, 2.2)) })); }
  else if (s.id === 's6') calendar(t, lt, CAL_CROSS);
  else if (s.id === 'w22') yearWipe(t, lt * 1.667, MAG, '2022', () => calendar(t, 3, CAL_CROSS), () => teenBed(t, 0));
  else if (s.id === 's7') teenBed(t, lt);
  else if (s.id === 's8') phone(t, lt, CHAT_A);
  else if (s.id === 's9') calendar(t, lt, { month: 'out22', circ: [[1, -2], [15, -2], [29, -2]], cancel: [[15, .15], [29, .75]], z: 1.12, fy: 980 });
  else if (s.id === 's10') drawer(t, lt);
  else if (s.id === 's11') { const i = Math.min(2, Math.floor(lt / .67)); calendar(t, lt, { month: BLANK[i], flip: i < 2 ? seg(lt - i * .67, .45, .67) : null }); }
  else if (s.id === 'w26') yearWipe(t, lt * 1.667, '#00b8d8', '2026', () => calendar(t, 9, { month: 'dez25' }), () => fatherNight(t, 0, 0));
  else if (s.id === 's12') fatherNight(t, lt, eOut(seg(lt, 1.9, 2.2)));
  else if (s.id === 's13') phone(t, lt, CHAT_B);
  else if (s.id === 's14') { copoClose(t, lt); grainAmt = .06; }
  else if (s.id === 's15') { grainAmt = .06; const z = lerp(1.3, 1.04, eIO(seg(lt, 0, 5.6))), drift = lt * 12;
    const paiTurn = eOut(seg(lt, .2, .6)) * (1 - eOut(seg(lt, 1.8, 2.2))), leoTurn = eOut(seg(lt, 1.9, 2.3)) * (1 - eOut(seg(lt, 4.9, 5.3)));
    cam(z, clamp(545 + drift, 540 / z, W - 540 / z), Math.min(1180 - drift * .5, H - 960 / z), () => pixelZone(t, { duo: true, race: true, paiTurn, leoTurn })); }
  else if (s.id === 'blk') { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); grainAmt = 0; }
  else if (s.id === 's16') { moral(t, 71.4); grainAmt = .05; }
  else if (s.id === 's17') { endCard(t, 76.55); grainAmt = .04; }
  if (s.id === 's13' && lt > .6 && lt < .6 + 4 / 24) glitch(1 - (lt - .6) * 6);
  if (s.id.startsWith('w')) grainAmt = .1;
  return { s, grainAmt };
}
// the voices (kinetic captions word by word); key = the word that glows; phone = the text is on the phone screen
export const VON = [
  { id: 'l1', t: .15, who: 'Leonor', col: CYAN, key: 'comando!' }, { id: 'n1', t: 3.6, key: 'quinze' }, { id: 'n2', t: 7.4, key: 'corrida.' },
  { id: 'p0', t: 12.4, who: 'Pai', col: MAG, key: 'salta.' }, { id: 'l0', t: 14.8, who: 'Leonor', col: CYAN, key: 'ganhar?' }, { id: 'p3', t: 16.35, who: 'Pai', col: MAG, key: 'sozinha.' },
  { id: 'n11', t: 18.05, key: 'sorte.' }, { id: 'p1', t: 22.8, who: 'Pai', col: MAG, key: 'última,' }, { id: 'n12', t: 25.75, key: 'ombro' },
  { id: 'n3', t: 28.8, key: 'riscava' }, { id: 'n4', t: 32.7, key: 'planos.' },
  { id: 'l2', t: 35.2, who: 'Leonor', col: CYAN, phone: true }, { id: 'n5', t: 39.1, key: 'também' }, { id: 'n6', t: 40.8, key: 'gaveta.' },
  { id: 'n7', t: 46.2, key: 'vibrou.' }, { id: 'l3', t: 49.8, who: 'Leonor', col: CYAN, phone: true }, { id: 'n8', t: 54.7, key: 'Gamer' },
  { id: 'p2', t: 59.3, who: 'Pai', col: MAG, key: 'botões?' }, { id: 'l4', t: 61.0, who: 'Leonor', col: CYAN, key: 'ganhar.' },
  { id: 'l5', t: 66.3, who: 'Leonor', col: CYAN, key: 'ganhar.' },
  { id: 'n9', t: 71.4, moral: true }, { id: 'n10', t: 76.9, end: true },
];
let WORDS = {};
// hand-made card breaks where the automatic split reads badly (words per card)
const SPLIT = { l1: [1, 4], n1: [5, 5], n2: [4, 5], p1: [2, 3], n3: [2, 6], n4: [3, 4], n6: [6, 3], n7: [6, 3], n8: [2, 5, 4], p2: [5], l4: [1, 6], p0: [2, 2], l0: [3, 3], p3: [3], n11: [4, 4], n12: [4, 5], l5: [2, 5] };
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
    if (v.who && ci === 0) { g.font = '900 54px Montserrat'; items.unshift({ w: v.who + ':', dt: -.08, ww: 0, name: true }); items[0].ww = g.measureText(items[0].w + ' ').width; }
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
const WHIP = new Set(['s2', 's3', 'b1', 'b2', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 's13', 's14', 'b4', 's15', 's16']);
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
// bloom on the bright parts (screens, lamps, glows) and a gentle film grade: a touch more contrast and warmth in the past, cooler at night
let PB = null, PB2 = null;
function post(c) {
  if (!PB) { PB = document.createElement('canvas'); PB.width = W / 4; PB.height = H / 4; PB2 = document.createElement('canvas'); PB2.width = W; PB2.height = H; }
  const b = PB.getContext('2d'); b.filter = 'brightness(1.1) contrast(1.6)'; b.drawImage(cv, 0, 0, W / 4, H / 4);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = c.id === 's16' || c.id === 's17' ? .12 : .26; g.filter = 'blur(14px)'; g.drawImage(PB, 0, 0, W, H); g.restore();
  const p = PB2.getContext('2d'); p.filter = 'contrast(1.06) saturate(1.08)'; p.drawImage(cv, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(PB2, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = rad(g, W / 2, H * .46, H * .32, H * .78, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(70,60,90,1)']]); g.globalAlpha = .55; g.fillRect(0, 0, W, H); g.restore();
}

function stampOut(c) { const map = { s1: 'SÁB 06 ABR 2019', s3: 'SÁB 06 ABR 2019', s4a: 'SÁB 20 ABR 2019', s4b: 'SÁB 04 MAI 2019', s4c: 'SÁB 18 MAI 2019', s5: 'SÁB 18 MAI 2019', b1: 'SÁB 06 ABR 2019', b3: 'SÁB 18 MAI 2019', s15: 'SÁB 14 MAR 2026', s7: 'SEX 14 OUT 2022', s10: '2024', s12: 'SÁB 07 MAR 2026' };
  const txt = map[c.id]; if (!txt) return; g.save(); g.globalAlpha = .5; g.fillStyle = '#ffffff'; g.font = '600 30px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(txt, 840, 285); g.restore(); }
window.DUR = OUT;
window.render = t => {
  TX.length = 0; const c = shotAt(t);
  const r = renderSrc(t);
  whip(t, c);
  if (c.id === 'logo') { sting(t - c.a); grain(t, .03); return; }
  post(c);
  if (c.id !== 'blk') grain(t, r.grainAmt);
  stampOut(c);
  captions(t);
  if (t > 69.6 && t < 70.0) { g.fillStyle = `rgba(0,0,0,${seg(t, 69.6, 70.0)})`; g.fillRect(0, 0, W, H); }
  if (t >= 71.0 && t < 71.3) { g.fillStyle = `rgba(0,0,0,${1 - seg(t, 71.0, 71.3)})`; g.fillRect(0, 0, W, H); }
};
window.TEXTS = () => TX.map(({ id, text, x0, y0, x1, y1 }) => ({ id, text, x0, y0, x1, y1 }));
window.CUES = () => VON.map((v, i) => ({ t0: v.t, t1: Math.min(v.t + (DURS[v.id] || 2) + .45, VON[i + 1] ? VON[i + 1].t - .05 : OUT), text: (WORDS[v.id] || []).map(w => w[0]).join(' ') }));
// sound events
const EV = [];
const ev = (t, type, o = {}) => { if (t != null) EV.push({ t: +t.toFixed(3), type, ...o }); };
ev(.05, 'door'); ev(.5, 'pick');
ev(3.9, 'pencil'); for (let x = 3.95; x < 4.5; x += .08) ev(x, 'pencil'); for (let x = 5.15; x < 5.7; x += .08) ev(x, 'pencil');
ev(7.2, 'gameMusic', { d: 18.4 }); for (let x = 7.6; x < 12.1; x += .27) ev(x, 'btn', { g: .6 });
ev(12.8, 'btn', { g: 1.2 }); ev(13.75, 'btn', { g: 1.2 }); ev(15.1, 'laugh'); ev(16.6, 'heart');
ev(19.45, 'whoosh', { g: .5 }); ev(19.45, 'impact'); ev(19.5, 'chime');
for (let x = 20.8; x < 25.3; x += .27) ev(x, 'btn', { g: .6 }); ev(24.75, 'chime'); ev(25.0, 'laugh');
for (let i = 0; i < 6; i++) for (let x = 0; x < .28; x += .07) ev(28.6 + .15 + i * .3 + x, 'pencil');
ev(31.3, 'whoosh');
ev(35.35, 'notif'); ev(38.0, 'notif');
for (let x = 39.15; x < 39.5; x += .07) ev(x, 'pencil'); for (let x = 39.75; x < 40.1; x += .07) ev(x, 'pencil');
ev(40.7, 'door', { g: .5 });
ev(43.3, 'whip'); ev(43.95, 'whip');
ev(44.8, 'whoosh');
ev(47.95, 'notif'); ev(48.25, 'notif');
ev(49.6, 'notif'); ev(49.7, 'static', { g: .4 });
ev(54.45, 'shimmer'); ev(54.7, 'chime');
ev(58.3, 'impact'); ev(58.35, 'chime');
ev(59.0, 'room', { d: 11.0 }); for (let x = 59.2; x < 64.5; x += .24) ev(x, 'btn', { g: .45 }); ev(62.9, 'laugh');
ev(65.3, 'heart');
ev(71.0, 'chord'); ev(74.8, 'shimmer');
ev(75.48, 'whip'); ev(75.78, 'whip'); ev(75.9, 'whip'); ev(76.12, 'shimmer'); ev(76.2, 'impact'); ev(79.4, 'chime');
SHOTS.forEach(c => { if (WHIP.has(c.id) && c.a > 0) ev(c.a - .05, 'whip'); });
VON.forEach(v => ev(v.t, 'vo', { id: v.id }));
window.EV = EV.sort((a, b) => a.t - b.t);
await Promise.all(['600 34px Outfit', '700 34px Outfit', '800 40px Outfit', '900 60px Montserrat', '800 92px Outfit', '700 52px Outfit', 'italic 800 230px "Barlow Condensed"', 'italic 900 112px "Barlow Condensed"', '600 30px "JetBrains Mono"', '700 30px "JetBrains Mono"'].map(f => document.fonts.load(f)));
LOGO = new Image(); LOGO.src = 'refs/logo-pixel-zone.png'; await LOGO.decode();
COPO = new Image(); COPO.src = 'refs/copo-gamer.png'; await COPO.decode();
DURS = await (await fetch('voices/dur.json')).json();
WORDS = await (await fetch('voices/words.json')).json();
MORAL = WORDS.n9.map(([w, dt]) => [w, dt]);
window.READY = true;
