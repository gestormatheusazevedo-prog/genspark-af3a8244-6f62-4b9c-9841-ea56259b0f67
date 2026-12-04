// Illustration kit for "Mãe, joga comigo": faceless mannequin characters with soft shading, cozy rooms, props.
// Everything is drawn with Canvas 2D at 1080×1920; units are pixels of that frame.
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const eOut = x => 1 - Math.pow(1 - clamp(x), 4);                 // ≈ cubic-bezier(.23,1,.32,1)
export const eIO = x => { x = clamp(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };   // ≈ (.77,0,.175,1)
export const spring = x => { x = clamp(x); return 1 - Math.exp(-6 * x) * Math.cos(9 * x * .8); };
export const mixc = (a, b, k) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function lin(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
export function rad(g, x, y, r0, r1, stops) { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
// paper / wall grain tile
let PAPER = null;
export function paper() {
  if (PAPER) return PAPER; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const d = g.createImageData(256, 256);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - .5) * 60; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); PAPER = c; return c;
}
export function texture(g, x, y, w, h, a = .07) { g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(paper(), 'repeat'); g.fillRect(x, y, w, h); g.restore(); }

// —— mannequin parts ——
const SKIN = ['#fbfbfd', '#e2e1e9', '#a9a7b8'];
function capsule(g, x1, y1, x2, y2, w, col, shade) {
  const L = (c, lw, ox, oy, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1 + ox, y1 + oy); g.lineTo(x2 + ox, y2 + oy); g.stroke(); };
  g.save(); g.lineCap = 'round';
  L(shade, w, 0, 0); L(mixc(col, shade, .45), w * .86, -w * .04, -w * .03); L(col, w * .66, -w * .1, -w * .08); L(mixc(col, '#ffffff', .3), w * .26, -w * .2, -w * .16, .55);
  g.restore();
}
function blob(g, x, y, rx, ry, c0, c1, rot = 0) { g.save(); g.fillStyle = rad(g, x - rx * .35, y - ry * .4, 2, Math.max(rx, ry) * 1.3, [[0, c0], [1, c1]]); g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); if (c0 === SKIN[0]) { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x - rx * .35, y - ry * .38, rx * .28, ry * .2, -.5, 0, 7); g.fill(); } g.restore(); }
function head(g, x, y, s, turn = 0) {
  g.save(); g.fillStyle = rad(g, x - 30 * s, y - 40 * s, 4, 150 * s, [[0, '#ffffff'], [.45, SKIN[1]], [1, SKIN[2]]]); g.beginPath(); g.ellipse(x, y, 86 * s, 100 * s, 0, 0, 7); g.fill();
  g.clip(); g.fillStyle = rad(g, x + 50 * s, y + 70 * s, 10, 110 * s, [[0, 'rgba(90,86,120,.35)'], [1, 'rgba(90,86,120,0)']]); g.fillRect(x - 90 * s, y - 100 * s, 180 * s, 200 * s);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 5 * s; g.beginPath(); g.ellipse(x, y, 84 * s, 98 * s, 0, Math.PI * 1.05, Math.PI * 1.45); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - 38 * s, y - 52 * s, 16 * s, 24 * s, -.5, 0, 7); g.fill(); g.restore(); if (turn) { g.save(); g.globalAlpha = .5 * Math.abs(turn); g.fillStyle = SKIN[0]; g.beginPath(); g.ellipse(x + turn * 40 * s, y + 6 * s, 30 * s, 42 * s, 0, 0, 7); g.fill(); g.restore(); } }
function shadowFloor(g, x, y, rx, a = .28) { g.save(); g.fillStyle = rad(g, x, y, 0, rx, [[0, `rgba(20,14,24,${a})`], [1, 'rgba(20,14,24,0)']]); g.beginPath(); g.ellipse(x, y, rx, rx * .2, 0, 0, 7); g.fill(); g.restore(); }
// hair seen from the back; style: pony | bun | long | short; turn −1..1 shows a sliver of the side of the face
function hairBack(g, x, y, s, spec, t = 0, turn = 0) {
  const h = spec.hair, d = mixc(h, '#000000', .35);
  g.save(); g.fillStyle = rad(g, x - 30 * s, y - 50 * s, 5, 120 * s, [[0, mixc(h, '#ffffff', .15)], [1, d]]);
  g.beginPath(); g.ellipse(x - turn * 22 * s, y - 8 * s, 90 * s, 96 * s, 0, Math.PI * .92, Math.PI * 2.08); g.fill();
  g.beginPath(); g.ellipse(x - turn * 22 * s, y - 10 * s, 90 * s, 88 * s, 0, 0, Math.PI); g.fill();
  if (spec.style === 'pony') { const sw = Math.sin(t * 3) * 8 * s; g.beginPath(); g.moveTo(x - 22 * s, y - 70 * s); g.quadraticCurveTo(x - 30 * s + sw, y + 40 * s, x - 6 * s + sw * 1.6, y + 150 * s); g.quadraticCurveTo(x + 18 * s + sw, y + 40 * s, x + 22 * s, y - 70 * s); g.fill(); g.fillStyle = spec.tie || '#ff5aa0'; g.beginPath(); g.ellipse(x, y - 64 * s, 20 * s, 12 * s, 0, 0, 7); g.fill(); }
  if (spec.style === 'bun') { g.beginPath(); g.arc(x - turn * 20 * s, y - 104 * s, 40 * s, 0, 7); g.fill(); }
  if (spec.style === 'long') { g.beginPath(); g.moveTo(x - 92 * s, y - 10 * s); g.quadraticCurveTo(x - 110 * s, y + 140 * s, x - 70 * s, y + 230 * s); g.lineTo(x + 70 * s, y + 230 * s); g.quadraticCurveTo(x + 110 * s, y + 140 * s, x + 92 * s, y - 10 * s); g.fill(); }
  if (spec.headphones) { g.strokeStyle = '#2a2236'; g.lineWidth = 22 * s; g.beginPath(); g.ellipse(x, y - 8 * s, 96 * s, 104 * s, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    for (const sx of [-1, 1]) { blob(g, x + sx * 96 * s, y + 10 * s, 26 * s, 40 * s, '#5a4a7a', '#231a33'); g.fillStyle = '#b86bff'; g.beginPath(); g.ellipse(x + sx * 104 * s, y + 10 * s, 5 * s, 16 * s, 0, 0, 7); g.fill(); } }
  g.restore();
}
function torso(g, x, yTop, yBot, wTop, wBot, col) {
  g.save(); g.fillStyle = lin(g, x - wTop, 0, x + wTop, 0, [[0, mixc(col, '#ffffff', .16)], [.55, col], [1, mixc(col, '#000000', .3)]]);
  g.beginPath(); g.moveTo(x - wTop * .78, yTop); g.quadraticCurveTo(x - wTop, yTop + 6, x - wTop, yTop + 60); g.lineTo(x - wBot, yBot); g.quadraticCurveTo(x, yBot + 18, x + wBot, yBot); g.lineTo(x + wTop, yTop + 60); g.quadraticCurveTo(x + wTop, yTop + 6, x + wTop * .78, yTop); g.closePath(); g.fill();
  g.clip(); const hgt = yBot - yTop;
  g.fillStyle = lin(g, 0, yTop, 0, yBot + 18, [[0, 'rgba(255,255,255,.14)'], [.25, 'rgba(255,255,255,0)'], [.8, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.28)']]); g.fillRect(x - wTop - 10, yTop, wTop * 2 + 20, hgt + 30);
  g.strokeStyle = mixc(col, '#000000', .25); g.globalAlpha = .45; g.lineWidth = 3; g.lineCap = 'round';
  [[-.35, .35, -.2, .8], [.25, .3, .35, .75], [-.05, .55, .05, .9]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(x + a * wTop, yTop + b * hgt); g.quadraticCurveTo(x + (a + c) * wTop * .55, yTop + (b + d) * hgt * .5, x + c * wTop, yTop + d * hgt); g.stroke(); });
  g.globalAlpha = 1; g.fillStyle = mixc(col, '#000000', .18); g.fillRect(x - wTop - 10, yBot - 26, wTop * 2 + 20, 30);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - wTop + 4, yTop + 40); g.lineTo(x - wBot + 4, yBot - 30); g.stroke();
  g.restore();
}
// seated, seen from the back (cross-legged on the floor, or on a bag/chair); s = scale (adult 1)
export function sitBack(g, x, y, s, spec, o = {}) {
  const t = o.t || 0, bob = Math.sin(t * 2.2) * 3 * s, pants = spec.pants || '#3a4466';
  if (!o.noShadow) shadowFloor(g, x, y, 240 * s);
  blob(g, x - 150 * s, y - 40 * s, 92 * s, 46 * s, mixc(pants, '#ffffff', .1), mixc(pants, '#000000', .35), -.15);
  blob(g, x + 150 * s, y - 40 * s, 92 * s, 46 * s, mixc(pants, '#ffffff', .1), mixc(pants, '#000000', .35), .15);
  const ty = y - 330 * s + bob;
  // arms (elbows out, hands forward and hidden)
  for (const sx of [-1, 1]) capsule(g, x + sx * 105 * s, ty + 60 * s, x + sx * 150 * s, y - 150 * s + bob, 56 * s, spec.top, mixc(spec.top, '#000000', .35));
  torso(g, x, ty + 30 * s, y - 60 * s, 118 * s, 104 * s, spec.top);
  if (spec.collar) { g.fillStyle = mixc(spec.top, '#000000', .2); rr(g, x - 50 * s, ty + 22 * s, 100 * s, 22 * s, 10 * s); g.fill(); }
  g.fillStyle = SKIN[1]; rr(g, x - 26 * s, ty - 10 * s, 52 * s, 50 * s, 18 * s); g.fill();
  const hx = x + (o.turn || 0) * 26 * s, hy = ty - 100 * s;
  head(g, hx, hy, s, o.turn || 0); hairBack(g, hx, hy, s, spec, t, o.turn || 0);
}
// standing, seen from the side, facing right (the mother at the door with a dish towel)
export function standSide(g, x, y, s, spec, o = {}) {
  const pants = spec.pants || '#2c3042', t = o.t || 0;
  shadowFloor(g, x, y, 150 * s);
  if (o.bag) { g.save(); g.fillStyle = lin(g, x - 170 * s, 0, x - 40 * s, 0, [[0, mixc(o.bag, '#000000', .3)], [1, o.bag]]); rr(g, x - 170 * s, y - 820 * s, 120 * s, 300 * s, 40 * s); g.fill(); g.fillStyle = mixc(o.bag, '#000000', .2); rr(g, x - 160 * s, y - 640 * s, 100 * s, 90 * s, 20 * s); g.fill(); g.strokeStyle = mixc(o.bag, '#000000', .4); g.lineWidth = 10 * s; g.beginPath(); g.moveTo(x - 60 * s, y - 800 * s); g.lineTo(x - 20 * s, y - 640 * s); g.stroke(); g.restore(); }
  capsule(g, x - 10 * s, y - 470 * s, x - 22 * s, y - 20 * s, 60 * s, pants, mixc(pants, '#000000', .35));
  capsule(g, x + 14 * s, y - 470 * s, x + 30 * s, y - 20 * s, 60 * s, mixc(pants, '#ffffff', .06), mixc(pants, '#000000', .3));
  for (const dx of [-22, 30]) { g.fillStyle = '#2a2228'; rr(g, x + (dx - 22) * s, y - 26 * s, 74 * s, 30 * s, 14 * s); g.fill(); }
  // long hair behind
  g.fillStyle = lin(g, 0, y - 980 * s, 0, y - 640 * s, [[0, spec.hair], [1, mixc(spec.hair, '#000000', .3)]]);
  if (spec.style !== 'short') { g.beginPath(); g.moveTo(x - 60 * s, y - 960 * s); g.quadraticCurveTo(x - 120 * s, y - 760 * s, x - 70 * s, y - 640 * s); g.lineTo(x + 10 * s, y - 700 * s); g.lineTo(x + 30 * s, y - 940 * s); g.fill(); }
  g.save(); g.fillStyle = lin(g, x - 90 * s, 0, x + 90 * s, 0, [[0, mixc(spec.top, '#000000', .25)], [.6, spec.top], [1, mixc(spec.top, '#ffffff', .12)]]); rr(g, x - 80 * s, y - 830 * s, 160 * s, 400 * s, 60 * s); g.fill(); g.restore();
  g.fillStyle = SKIN[1]; rr(g, x - 14 * s, y - 860 * s, 40 * s, 50 * s, 14 * s); g.fill();
  head(g, x + 12 * s, y - 930 * s, s); g.fillStyle = SKIN[1]; g.beginPath(); g.ellipse(x + 96 * s, y - 920 * s, 9 * s, 13 * s, 0, 0, 7); g.fill();
  g.fillStyle = spec.hair; g.beginPath(); g.ellipse(x - 4 * s, y - 990 * s, 82 * s, 52 * s, -.15, Math.PI * .95, Math.PI * 2.05); g.fill();
  // arm with the towel
  const ax = x + 60 * s + Math.sin(t * 1.4) * 4 * s, ay = y - 560 * s;
  capsule(g, x + 10 * s, y - 780 * s, ax, ay, 50 * s, spec.top, mixc(spec.top, '#000000', .35));
  blob(g, ax + 4 * s, ay + 6 * s, 26 * s, 26 * s, SKIN[0], SKIN[2]);
  if (o.pad) pad(g, ax + 46 * s, ay - 6 * s, .42 * s, { rot: -.5 });
  if (o.towel) { g.save(); g.fillStyle = '#e9eef6'; g.beginPath(); g.moveTo(ax - 20 * s, ay + 10 * s); g.quadraticCurveTo(ax - 30 * s, ay + 140 * s, ax - 10 * s, ay + 200 * s); g.lineTo(ax + 50 * s, ay + 190 * s); g.quadraticCurveTo(ax + 40 * s, ay + 90 * s, ax + 30 * s, ay + 10 * s); g.fill();
    g.strokeStyle = '#7aa0d8'; g.lineWidth = 8 * s; for (const k of [.45, .65]) { g.beginPath(); g.moveTo(ax - 22 * s, ay + 200 * s * k); g.lineTo(ax + 44 * s, ay + 196 * s * k); g.stroke(); } g.restore(); }
}
// standing, seen from the back; raise 0..1 lifts the right hand to knock
export function standBack(g, x, y, s, spec, o = {}) {
  const pants = spec.pants || '#2c3042', r = o.raise || 0;
  shadowFloor(g, x, y, 160 * s);
  for (const sx of [-1, 1]) capsule(g, x + sx * 38 * s, y - 470 * s, x + sx * 44 * s, y - 20 * s, 64 * s, pants, mixc(pants, '#000000', .35));
  capsule(g, x - 110 * s, y - 790 * s, x - 128 * s, y - 520 * s, 52 * s, spec.top, mixc(spec.top, '#000000', .35));
  const hx = lerp(x + 128 * s, x + 150 * s, r), hy = lerp(y - 520 * s, y - 930 * s, eIO(r));
  torso(g, x, y - 840 * s, y - 430 * s, 112 * s, 100 * s, spec.top);
  capsule(g, x + 110 * s, y - 790 * s, lerp(x + 128 * s, x + 170 * s, r), lerp(y - 520 * s, y - 760 * s, r), 52 * s, spec.top, mixc(spec.top, '#000000', .35));
  capsule(g, lerp(x + 128 * s, x + 170 * s, r), lerp(y - 520 * s, y - 760 * s, r), hx, hy, 46 * s, spec.top, mixc(spec.top, '#000000', .35));
  blob(g, hx, hy - 6 * s, 26 * s, 28 * s, SKIN[0], SKIN[2]);
  g.fillStyle = SKIN[1]; rr(g, x - 26 * s, y - 880 * s, 52 * s, 56 * s, 18 * s); g.fill();
  head(g, x, y - 960 * s, s); hairBack(g, x, y - 960 * s, s, spec, o.t || 0);
}
// seated on a sofa, seen from the side, facing right, holding a phone
export function sitSide(g, x, y, s, spec, o = {}) {
  const pants = spec.pants || '#3a4258', look = o.look || 0;
  capsule(g, x, y - 300 * s, x + 200 * s, y - 320 * s, 72 * s, pants, mixc(pants, '#000000', .35));
  capsule(g, x + 200 * s, y - 320 * s, x + 214 * s, y - 40 * s, 62 * s, mixc(pants, '#ffffff', .05), mixc(pants, '#000000', .3));
  g.fillStyle = '#ece6de'; rr(g, x + 180 * s, y - 34 * s, 90 * s, 34 * s, 14 * s); g.fill();
  g.fillStyle = lin(g, 0, y - 980 * s, 0, y - 560 * s, [[0, spec.hair], [1, mixc(spec.hair, '#000000', .3)]]);
  if (spec.style !== 'short') { g.beginPath(); g.moveTo(x - 70 * s, y - 900 * s); g.quadraticCurveTo(x - 140 * s, y - 680 * s, x - 90 * s, y - 520 * s); g.lineTo(x + 0 * s, y - 560 * s); g.lineTo(x + 10 * s, y - 860 * s); g.fill(); }
  g.save(); g.translate(x - 20 * s, y - 330 * s); g.rotate(-.08); g.fillStyle = lin(g, -90 * s, 0, 90 * s, 0, [[0, mixc(spec.top, '#000000', .25)], [.6, spec.top], [1, mixc(spec.top, '#ffffff', .14)]]); rr(g, -82 * s, -380 * s, 164 * s, 400 * s, 60 * s); g.fill(); g.restore();
  g.fillStyle = SKIN[1]; rr(g, x - 40 * s, y - 760 * s, 44 * s, 50 * s, 14 * s); g.fill();
  const hx = x - 10 * s + look * 10 * s, hy = y - 830 * s + look * 14 * s;
  head(g, hx, hy, s); g.fillStyle = SKIN[1]; g.beginPath(); g.ellipse(hx + 84 * s, hy + 14 * s, 9 * s, 13 * s, 0, 0, 7); g.fill();
  g.fillStyle = spec.hair; g.beginPath(); g.ellipse(hx - 14 * s, hy - 56 * s, 84 * s, 54 * s, -.2, Math.PI * .95, Math.PI * 2.05); g.fill();
  const ex = x + 70 * s, ey = y - 500 * s, px = x + 150 * s, py = y - 640 * s;
  capsule(g, x - 10 * s, y - 680 * s, ex, ey, 50 * s, spec.top, mixc(spec.top, '#000000', .35)); capsule(g, ex, ey, px - 10 * s, py + 20 * s, 44 * s, spec.top, mixc(spec.top, '#000000', .35));
  if (o.phone) { g.save(); g.translate(px, py); g.rotate(-.35); g.fillStyle = '#16141c'; rr(g, -26 * s, -50 * s, 52 * s, 100 * s, 10 * s); g.fill(); g.fillStyle = o.glow ? '#bfe9ff' : '#3a4a6a'; rr(g, -21 * s, -44 * s, 42 * s, 88 * s, 7 * s); g.fill(); g.restore();
    if (o.glow) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, px, py, 0, 220 * s, [[0, `rgba(120,200,255,${.35 * o.glow})`], [1, 'rgba(120,200,255,0)']]); g.fillRect(px - 240 * s, py - 240 * s, 480 * s, 480 * s); g.restore(); } }
  blob(g, px - 6 * s, py + 22 * s, 24 * s, 26 * s, SKIN[0], SKIN[2]);
}
// a game controller (generic, no brand); glow 0..1 lights it blue
export function pad(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  if (o.glow) { g.save(); g.shadowColor = '#3ac8ff'; g.shadowBlur = 60 * o.glow * s; g.fillStyle = `rgba(60,200,255,${.25 * o.glow})`; g.beginPath(); g.ellipse(0, 0, 150 * s, 90 * s, 0, 0, 7); g.fill(); g.restore(); }
  const body = (c0, c1) => { g.fillStyle = lin(g, 0, -60 * s, 0, 70 * s, [[0, c0], [1, c1]]); g.beginPath(); g.moveTo(-90 * s, -40 * s); g.quadraticCurveTo(0, -62 * s, 90 * s, -40 * s); g.quadraticCurveTo(140 * s, -20 * s, 128 * s, 50 * s); g.quadraticCurveTo(118 * s, 90 * s, 78 * s, 70 * s); g.quadraticCurveTo(50 * s, 40 * s, 0, 40 * s); g.quadraticCurveTo(-50 * s, 40 * s, -78 * s, 70 * s); g.quadraticCurveTo(-118 * s, 90 * s, -128 * s, 50 * s); g.quadraticCurveTo(-140 * s, -20 * s, -90 * s, -40 * s); g.fill(); };
  g.fillStyle = 'rgba(0,0,0,.25)'; g.save(); g.translate(8 * s, 14 * s); body('rgba(0,0,0,.3)', 'rgba(0,0,0,.3)'); g.restore();
  body('#3c3e48', '#17181e');
  g.fillStyle = '#0d0e12'; g.fillRect(-72 * s, -8 * s, 44 * s, 14 * s); g.fillRect(-57 * s, -23 * s, 14 * s, 44 * s);
  const bc = o.glow ? ['#7ae0ff', '#7ae0ff', '#7ae0ff', '#7ae0ff'] : ['#5a5c66', '#5a5c66', '#5a5c66', '#5a5c66'];
  [[62, -16], [82, 2], [62, 20], [42, 2]].forEach(([bx, by], i) => { g.fillStyle = bc[i]; g.beginPath(); g.arc(bx * s, by * s, 9 * s, 0, 7); g.fill(); });
  for (const sx of [-1, 1]) { g.fillStyle = '#0d0e12'; g.beginPath(); g.arc(sx * 30 * s, 28 * s, 16 * s, 0, 7); g.fill(); }
  if (o.glow) { g.fillStyle = `rgba(120,220,255,${o.glow})`; g.fillRect(-14 * s, -30 * s, 28 * s, 6 * s); }
  g.restore();
}
export function heart(g, x, y, s, col = '#ff3d8b') { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -40, -60, 0, -30); g.bezierCurveTo(40, -60, 60, -10, 0, 30); g.fill(); g.restore(); }
// seated, seen from the FRONT (on a sofa or a bean bag), holding a controller in the lap. s = scale (adult 1)
// o.lean: the upper body tilts around the hips (rad, − = towards the left); o.tilt: extra tilt of the head;
// o.pad: { glow } or false; o.reach: [x, y] the right hand goes there (pointing at the other one's controller, a hand on her head)
// o.armAround: the left arm goes behind the person on the left (x) and the hand rests on her shoulder at [x, y]
export function sitFront(g, x, y, s, spec, o = {}) {
  const t = o.t || 0, pants = spec.pants || '#3a4466', bob = Math.sin(t * 2.2) * 2 * s, top = spec.top, sh = mixc(top, '#000000', .35);
  for (const sx of [-1, 1]) { capsule(g, x + sx * 58 * s, y - 30 * s, x + sx * 66 * s, y + 210 * s, 70 * s, mixc(pants, '#ffffff', .04), mixc(pants, '#000000', .35));
    g.fillStyle = '#ece6de'; rr(g, x + sx * 66 * s - 44 * s, y + 220 * s, 88 * s, 36 * s, 14 * s); g.fill();
    blob(g, x + sx * 58 * s, y - 40 * s, 70 * s, 58 * s, mixc(pants, '#ffffff', .12), mixc(pants, '#000000', .3)); }
  g.save(); g.translate(x, y - 60 * s); g.rotate(o.lean || 0); g.translate(-x, -(y - 60 * s));
  const ty = y - 420 * s + bob, hx = x, hy = ty - 96 * s;
  const L = spec.style === 'long' || spec.style === 'pony';
  if (L) { g.fillStyle = lin(g, 0, hy - 90 * s, 0, hy + 240 * s, [[0, spec.hair], [1, mixc(spec.hair, '#000000', .35)]]); g.beginPath(); g.moveTo(hx - 92 * s, hy - 10 * s);
    g.quadraticCurveTo(hx - 118 * s, hy + (spec.style === 'long' ? 170 : 90) * s, hx - 84 * s, hy + (spec.style === 'long' ? 250 : 120) * s); g.lineTo(hx + 84 * s, hy + (spec.style === 'long' ? 250 : 120) * s);
    g.quadraticCurveTo(hx + 118 * s, hy + (spec.style === 'long' ? 170 : 90) * s, hx + 92 * s, hy - 10 * s); g.fill(); }
  if (o.armAround) { const [ax, ay] = o.armAround; capsule(g, x - 100 * s, ty + 70 * s, ax, ay, 52 * s, top, sh); }
  torso(g, x, ty + 30 * s, y - 40 * s, 120 * s, 108 * s, top);
  if (spec.collar) { g.fillStyle = mixc(top, '#000000', .2); g.beginPath(); g.moveTo(x - 46 * s, ty + 30 * s); g.lineTo(x, ty + 80 * s); g.lineTo(x + 46 * s, ty + 30 * s); g.lineTo(x + 30 * s, ty + 24 * s); g.lineTo(x, ty + 56 * s); g.lineTo(x - 30 * s, ty + 24 * s); g.fill(); }
  g.fillStyle = SKIN[1]; rr(g, x - 26 * s, ty - 14 * s, 52 * s, 54 * s, 18 * s); g.fill();
  g.save(); g.translate(hx, hy + 80 * s); g.rotate(o.tilt || 0); g.translate(-hx, -(hy + 80 * s));
  head(g, hx, hy, s);
  for (const sx of [-1, 1]) { g.fillStyle = SKIN[1]; g.beginPath(); g.ellipse(hx + sx * 86 * s, hy + 12 * s, 10 * s, 15 * s, 0, 0, 7); g.fill(); }
  g.fillStyle = lin(g, 0, hy - 100 * s, 0, hy, [[0, mixc(spec.hair, '#ffffff', .12)], [1, spec.hair]]); g.beginPath();
  if (spec.style === 'short') g.ellipse(hx, hy - 44 * s, 90 * s, 62 * s, 0, Math.PI * .96, Math.PI * 2.04);
  else { g.ellipse(hx, hy - 34 * s, 94 * s, 72 * s, 0, Math.PI * .98, Math.PI * 2.02); g.moveTo(hx - 94 * s, hy - 30 * s); g.quadraticCurveTo(hx - 40 * s, hy - 60 * s, hx + 30 * s, hy - 26 * s); g.quadraticCurveTo(hx + 70 * s, hy - 70 * s, hx + 94 * s, hy - 30 * s); }
  g.fill(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 4 * s; g.beginPath(); g.ellipse(hx - 20 * s, hy - 60 * s, 50 * s, 30 * s, -.3, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
  if (spec.style === 'pony') { g.fillStyle = spec.tie || '#ff5aa0'; g.beginPath(); g.ellipse(hx + 70 * s, hy - 70 * s, 16 * s, 12 * s, .4, 0, 7); g.fill(); }
  g.restore();
  const px = x, py = y - 150 * s;
  if (o.pad !== false) pad(g, px, py, .62 * s, { glow: o.pad && o.pad.glow || 0 });
  const rs = o.reachSide || 1, hands = [[px - 62 * s, py + 10 * s], [px + 62 * s, py + 10 * s]]; if (o.reach) hands[rs > 0 ? 1 : 0] = o.reach;
  hands.forEach(([hx2, hy2], i) => { const sx = i ? 1 : -1; if (i === 0 && o.armAround) return;
    const rch = o.reach && (i === 1) === (rs > 0), sx0 = x + sx * 108 * s, sy0 = ty + 70 * s;
    const ex = rch ? (sx0 + hx2) / 2 + sx * 40 * s : x + sx * 150 * s, ey = rch ? (sy0 + hy2) / 2 + 60 * s : y - 170 * s; capsule(g, x + sx * 108 * s, ty + 70 * s, ex, ey, 54 * s, top, sh); capsule(g, ex, ey, hx2 - sx * 6 * s, hy2, 46 * s, top, sh);
    blob(g, hx2, hy2, 26 * s, 24 * s, SKIN[0], SKIN[2]); });
  if (o.armAround) { const [ax, ay] = o.armAround; blob(g, ax, ay, 26 * s, 24 * s, SKIN[0], SKIN[2]); }
  g.restore();
}

export function handAt(g, x, y, s) { blob(g, x, y, 26 * s, 24 * s, SKIN[0], SKIN[2]); }
