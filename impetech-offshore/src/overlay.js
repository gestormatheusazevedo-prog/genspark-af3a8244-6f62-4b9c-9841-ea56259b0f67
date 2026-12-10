// Marks layer (screen space, 1080×1920): anchored labels with the risk chip, the treatment steps, the end index, subtitles and the end card.
import * as THREE from 'three';
import { clamp, seg, ss, eo } from '/core/lib.js';
import { VO, STOPS, T, DUR } from './timeline.js';

const cv = document.getElementById('ov'), g = cv.getContext('2d');
const SANS = 'Inter, sans-serif', MONO = 'JBMono, monospace';
const INK = '#f3f1ec', DIM = 'rgba(243,241,236,.64)', ACC = '#f5b820', LINE = 'rgba(243,241,236,.78)';
const LX = 72, LY = 252;    // the label column never moves
let CUES = [], texts = [];
const v3 = new THREE.Vector3(); let CAM;
const proj = v => { v3.copy(v).project(CAM); return [(v3.x + 1) / 2 * 1080, (1 - v3.y) / 2 * 1920, v3.z]; };
const fade = (t, a, d = .3) => ss(seg(t, a, a + d));

export async function initOverlay() {
  const dur = await (await fetch('voices/dur.json')).json(), words = await (await fetch('voices/words.json')).json();
  g.font = `600 46px ${SANS}`;
  for (let i = 0; i < VO.length; i++) {
    const v = VO[i]; if (v.id === 'z1') continue;
    const ws = words[v.id], end = Math.min(v.t + dur[v.id] + .35, VO[i + 1] ? VO[i + 1].t - .08 : DUR);
    const chunks = []; let cur = [];
    for (const [w, dt] of ws) { const test = [...cur.map(c => c[0]), w].join(' '); if (cur.length && (g.measureText(test).width > 900 || (/[,.:]$/.test(cur[cur.length - 1][0]) && test.length > 22))) { chunks.push(cur); cur = []; } cur.push([w, dt]); }
    if (cur.length) chunks.push(cur);
    chunks.forEach((c, j) => CUES.push({ id: v.id + '_' + j, t0: v.t + c[0][1] - .05, t1: j < chunks.length - 1 ? v.t + chunks[j + 1][0][1] - .08 : end, text: c.map(x => x[0]).join(' ') }));
  }
  window.CUES = () => CUES;
}
export const overlayTexts = () => texts;

function shadowText(txt, x, y, font, col, align = 'left', blur = 14) {
  g.font = font; g.textAlign = align; g.fillStyle = col; g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = blur; g.shadowOffsetY = 2; g.fillText(txt, x, y); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
}
// a label: anchor dot + leader to the column, index / name / spec; then the risk chip
function label(t, o) {
  const { t0, t1, a, idx, name, spec, id, warnT, warn, chip = 'SE PARAR' } = o;
  const dl = eo(seg(t, t0, t0 + .45)), tx = fade(t, t0 + .2, .35), out = 1 - fade(t, t1 - .35, .35);
  if (dl <= 0 || out <= 0) return;
  g.save(); g.globalAlpha = out;
  if (a && a[2] < 1) {
    const [ax, ay] = a, ex = LX + 10, ey = LY + (warn ? 300 : 168);
    g.fillStyle = INK; g.beginPath(); g.arc(ax, ay, 6, 0, 7); g.fill(); g.strokeStyle = 'rgba(243,241,236,.45)'; g.lineWidth = 2; g.beginPath(); g.arc(ax, ay, 6 + 12 * dl, 0, 7); g.stroke();
    const s1 = Math.hypot(ex - ax, ey - ay), s2 = 300, len = (s1 + s2) * dl;
    g.strokeStyle = LINE; g.lineWidth = 2.2; g.beginPath(); g.moveTo(ax, ay);
    if (len <= s1) g.lineTo(ax + (ex - ax) * len / s1, ay + (ly(ey) - ay) * len / s1); else { g.lineTo(ex, ey); g.lineTo(ex + (len - s1), ey); }
    g.stroke();
  }
  if (tx > 0) {
    g.globalAlpha = out * tx; const dx = (1 - tx) * 14;
    shadowText(idx, LX + dx, LY, `700 30px ${MONO}`, ACC);
    shadowText(name, LX + dx, LY + 70, `700 60px ${SANS}`, INK);
    if (spec) shadowText(spec, LX + dx, LY + 124, `500 34px ${SANS}`, DIM);
    if (tx > .99 && out > .99) texts.push({ id, text: name + ' ' + (spec || ''), x0: LX, y0: LY - 30, x1: 1010, y1: LY + 134 });
  }
  const wk = warnT ? fade(t, warnT, .35) : 0;
  if (wk > 0 && warn) {
    g.globalAlpha = out * wk; const y = LY + 210 + (1 - wk) * 10;
    g.font = `700 26px ${MONO}`; const cw = g.measureText(chip).width + 36;
    g.fillStyle = ACC; g.beginPath(); g.roundRect(LX, y - 34, cw, 48, 24); g.fill();
    g.fillStyle = '#14161a'; g.textAlign = 'left'; g.fillText(chip, LX + 18, y - 1);
    shadowText(warn, LX, y + 62, `600 38px ${SANS}`, INK);
    if (wk > .99 && out > .99) texts.push({ id: id + '_w', text: warn, x0: LX, y0: y - 34, x1: 1010, y1: y + 74 });
  }
  g.restore();
}
const ly = y => y;
const world = (obj, off = [0, 0, 0]) => obj.localToWorld(new THREE.Vector3(...off));

export function drawOverlay(t, camera, { G }) {
  CAM = camera; texts = []; g.clearRect(0, 0, 1080, 1920);
  // opening title
  { const k = fade(t, .4, .6) * (1 - fade(t, 6.6, .6)); if (k > 0) { g.save(); g.globalAlpha = k;
      shadowText('IMPETECH', LX, 250, `700 30px ${MONO}`, ACC); shadowText('Manutenção de embarcações', LX, 330, `800 60px ${SANS}`, INK); shadowText('de apoio offshore', LX, 400, `800 60px ${SANS}`, INK);
      shadowText('Importância, riscos de parada e corrosão', LX, 456, `500 32px ${SANS}`, DIM); g.restore();
      if (k > .99) texts.push({ id: 'title', text: 'Manutenção de embarcações de apoio offshore', x0: LX, y0: 220, x1: 1010, y1: 470 }); } }
  // the six stops
  const anchors = {
    ant: () => world(G.radars[0], [0, .3, 0]), prov: () => world(G.cranes[0].b1, [0, .3, 3]), trol: () => world(G.gantries[1].g, [0, 8.7, 4]),
    rov: () => world(G.aframes[0].hinge, [0, 8.8, 0]), def: () => world(G.fenders.find(f => f.s > 0 && f.x === 7).f, [0, .6, .2]), cal: () => world(G.marks.find(m => m.s > 0 && m.x === 0).m, [0, .8, 0]),
  };
  for (const S of STOPS) if (t > S.t0 - .2 && t < S.t1 + .2) label(t, { t0: S.t0 + 1.0, t1: S.t1 - .2, a: proj(anchors[S.g]()), idx: S.idx, name: S.name, spec: S.spec, id: S.g, warnT: S.risk + .1, warn: S.warn });
  // corrosion: the four steps
  if (t > T.rust && t < T.irata + .4) {
    const st = T.steps, steps = ['Inspeção e mapeamento', 'Preparação da superfície', 'Primer anticorrosivo', 'Acabamento e retoques'];
    label(t, { t0: T.rust + .9, t1: T.irata + .3, a: null, idx: '07', name: 'Corrosão e pintura', spec: 'Convés e costado', id: 'cor' });
    const k = fade(t, st[0] - .4, .4) * (1 - fade(t, T.irata - .1, .35));
    if (k > 0) { g.save(); g.globalAlpha = k;
      steps.forEach((s, i) => { const on = t >= st[i], cur = on && (i === 3 || t < st[i + 1]), y = LY + 222 + i * 64;
        const a = cur ? 1 : on ? .72 : .34; g.globalAlpha = k * a;
        g.fillStyle = cur ? ACC : 'rgba(243,241,236,.25)'; g.beginPath(); g.arc(LX + 20, y - 12, 20, 0, 7); g.fill();
        g.fillStyle = cur ? '#14161a' : INK; g.font = `700 24px ${MONO}`; g.textAlign = 'center'; g.fillText(String(i + 1), LX + 20, y - 3);
        shadowText(s, LX + 58, y, `${cur ? 700 : 500} 38px ${SANS}`, INK); });
      g.restore(); if (k > .99) texts.push({ id: 'steps', text: steps.join(' '), x0: LX, y0: LY + 190, x1: 1010, y1: LY + 430 }); }
  }
  // IRATA
  if (t > T.irata && t < T.end + .4) label(t, { t0: T.irata + 1.0, t1: T.end + .2, a: proj(new THREE.Vector3(-6.5, 8.2, 9.4)), idx: '08', name: 'Alpinista industrial IRATA', spec: 'Duas cordas · plano de resgate', id: 'irata', warnT: VO.find(v => v.id === 'g4').t, warn: 'Sem parar a embarcação', chip: 'SEM ANDAIME' });
  // the end index: 01–06 on the ship
  if (t > T.end + .8) { const out = 1 - fade(t, T.card, .5);
    STOPS.forEach((S, i) => { const k = fade(t, T.end + 1.0 + i * .18, .35) * out; if (k <= 0) return; const [x, y, z] = proj(anchors[S.g]()); if (z > 1) return;
      g.save(); g.globalAlpha = k; g.fillStyle = ACC; g.beginPath(); g.arc(x, y, 24 * (.7 + .3 * k), 0, 7); g.fill(); g.fillStyle = '#14161a'; g.font = `700 22px ${MONO}`; g.textAlign = 'center'; g.fillText(S.idx, x, y + 8); g.restore(); }); }
  // end card
  { const k = fade(t, T.card, .8); if (k > 0) { g.save(); g.globalAlpha = k * .84; g.fillStyle = '#0b1220'; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = k;
      const y0 = 700; shadowText('IMPETECH', 540, y0, `800 120px ${SANS}`, ACC, 'center', 0); shadowText('Serviços Industriais & Offshore', 540, y0 + 70, `600 40px ${SANS}`, INK, 'center', 0);
      g.fillStyle = 'rgba(245,184,32,.6)'; g.fillRect(440, y0 + 120, 200, 3);
      const k2 = fade(t, T.card + .7, .6); g.globalAlpha = k2;
      const rows = [['MATRIZ · ARACAJU/SE', 'Rua Teixeira de Freitas, 208', '(79) 99104-3141'], ['PLANTÕES', 'Fortaleza/CE: (84) 99801-2881', 'Rio/Macaé/Açu: (21) 96980-7340']];
      rows.forEach((r, i) => { const y = y0 + 230 + i * 210; shadowText(r[0], 540, y, `700 28px ${MONO}`, ACC, 'center', 0); shadowText(r[1], 540, y + 56, `500 38px ${SANS}`, INK, 'center', 0); shadowText(r[2], 540, y + 108, `500 38px ${SANS}`, INK, 'center', 0); });
      shadowText('Impetech@impetechoffshore.com.br', 540, y0 + 700, `500 34px ${SANS}`, DIM, 'center', 0); shadowText('www.impetechoffshore.com', 540, y0 + 752, `600 38px ${SANS}`, INK, 'center', 0);
      g.restore(); if (k2 > .99) texts.push({ id: 'card', text: 'IMPETECH contatos', x0: 80, y0: 600, x1: 1000, y1: 1470 }); } }
  // subtitles (bottom strip, one line, soft shadow, no box)
  for (const c of CUES) { if (t < c.t0 || t > c.t1) continue; const k = Math.min(fade(t, c.t0, .14), 1 - fade(t, c.t1 - .12, .12));
    g.save(); g.globalAlpha = k; shadowText(c.text, 540, 1712, `600 46px ${SANS}`, '#ffffff', 'center', 18); g.restore(); }
}
