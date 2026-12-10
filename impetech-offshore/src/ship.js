// A generic offshore supply vessel (PSV), built in code. Not a real ship: proportions only, no measurements are claimed.
// Metres. x: bow (+40) → stern (−40); y up (keel 0, main deck 7, waterline 5); z: starboard (+).
import * as THREE from 'three';
import { clamp, lerp } from '/core/lib.js';

export const LEN = 80, DECK = 7, WL = 5;
// half-breadth at the deck edge and the section's fullness along the length
export const halfB = x => x > 14 ? 9 * Math.sqrt(Math.max(0, 1 - ((x - 14) / 26.2) ** 2)) : x < -37 ? 9 - (-37 - x) * .15 : 9;
const keelY = x => x > 26 ? ((x - 26) / 14) ** 1.6 * 4.6 : 0;
const sheer = x => DECK + (x > 12 ? ((x - 12) / 28) ** 2 * 2.2 : 0);
const fullP = x => x > 14 ? lerp(5, 2.2, clamp((x - 14) / 24)) : 6;
export const deckY = sheer;
// point on the hull surface: side s (±1), a ∈ [0, π/2] (0 = deck edge, π/2 = keel)
function hullPt(x, a, s) {
  const W = Math.max(.04, halfB(x)), top = sheer(x), bot = keelY(x), p = fullP(x);
  const z = W * Math.pow(Math.cos(a), 2 / p), y = top - (top - bot) * Math.pow(Math.sin(a), 2 / p);
  return [x, y, s * z];
}
// the waterline half-breadth at height y (for decals): march the section
export function sideZ(x, y) {
  let best = 0, bd = 1e9;
  for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI / 2, [, py, pz] = hullPt(x, a, 1); const d = Math.abs(py - y); if (d < bd) { bd = d; best = pz; } }
  return best;
}
const RED = new THREE.Color('#8e2c22'), NAVY = new THREE.Color('#1d3b70'), BOOT = new THREE.Color('#16181c');
function hullGeometry() {
  const NX = 140, NA = 28, pos = [], col = [], idx = [];
  const xs = []; for (let i = 0; i <= NX; i++) { const u = i / NX; xs.push(-40 + 80 * (u < .7 ? u / .7 * .68 : .68 + (u - .7) / .3 * .32)); }
  const ring = (x, s) => { const r = []; for (let j = 0; j <= NA; j++) r.push(hullPt(x, j / NA * Math.PI / 2, s)); return r; };
  const push = p => { pos.push(...p); const c = p[1] < WL - .25 ? RED : p[1] < WL + .15 ? BOOT : NAVY; col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
  for (const s of [1, -1]) {
    const base = pos.length / 3;
    for (const x of xs) for (const p of ring(x, s)) push(p);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
      const a = base + i * (NA + 1) + j, b = a + NA + 1;
      if (s > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  // transom
  const tr = ring(-40, 1), base = pos.length / 3; const c0 = push([-40, (sheer(-40) + keelY(-40)) / 2, 0]);
  for (const p of tr) push(p); for (const p of tr) push([p[0], p[1], -p[2]]);
  for (let j = 0; j < NA; j++) { idx.push(c0, base + 1 + j + 1, base + 1 + j); idx.push(c0, base + NA + 2 + j, base + NA + 2 + j + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}
function deckGeometry() {
  const pos = [], idx = []; const N = 120;
  for (let i = 0; i <= N; i++) { const x = -40 + 80 * i / N, w = Math.max(.04, halfB(x)) - .02, y = sheer(x) + .01; pos.push(x, y, w, x, y, -w); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function wallGeometry(x0, x1, h) {   // bulwark along both sides
  const pos = [], idx = []; const N = 80;
  for (const s of [1, -1]) { const b = pos.length / 3;
    for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, w = halfB(x), y = sheer(x); pos.push(x, y, s * w, x, y + h, s * w); }
    for (let i = 0; i < N; i++) { const a = b + i * 2; if (s > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function buildShip(M) {
  const ship = new THREE.Group(), G = {};
  const sh = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const box = (w, h, d, mat, x, y, z, parent = ship) => { const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y, z); parent.add(m); return m; };
  const cyl = (r0, r1, h, mat, x, y, z, parent = ship, seg = 20) => { const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat)); m.position.set(x, y, z); parent.add(m); return m; };
  const beam = (a, b, r, mat, parent) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const m = sh(new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), mat)); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); parent.add(m); return m; };
  const bx = (a, b, w, mat, parent) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B); const m = sh(new THREE.Mesh(new THREE.BoxGeometry(w, L, w), mat)); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); parent.add(m); return m; };

  ship.add(sh(new THREE.Mesh(hullGeometry(), M.hull)));
  ship.add(sh(new THREE.Mesh(deckGeometry(), M.deck)));
  ship.add(sh(new THREE.Mesh(wallGeometry(-40, 12, 1.3), M.wall)));
  ship.add(sh(new THREE.Mesh(wallGeometry(12, 39.6, 1.0), M.hullTop)));
  // deck markings on the cargo deck (lanes)
  for (const z of [-5.5, 0, 5.5]) box(50, .02, .12, M.mark, -15, DECK + .03, z);
  // superstructure (forward): two tiers, the bridge with wings, the tijupá roof
  box(17, 4, 14, M.white, 20.5, 9, 0); box(15, 3.5, 13.2, M.white, 20.5, 12.75, 0);
  box(10.5, 3.3, 16.8, M.white, 23.3, 16.15, 0); box(11, .4, 17.2, M.white, 23.3, 17.95, 0);
  for (const [x0, len, y, z, d] of [[20.5, 16.6, 9.9, 7.02, .1], [20.5, 14.6, 13.2, 6.62, .1]]) { box(len, .7, d, M.glass, x0, y, z); box(len, .7, d, M.glass, x0, y, -z); }
  box(.12, 1.5, 16, M.glass, 28.56, 16.4, 0); box(10.2, 1.3, .1, M.glass, 23.3, 16.4, 8.42); box(10.2, 1.3, .1, M.glass, 23.3, 16.4, -8.42);
  for (const z of [-5, 5]) { cyl(.55, .65, 3.6, M.stack, 13.2, 16.3, z); }
  box(6, 1.2, 14, M.white, 31, sheer(31) + .6, 0);   // forecastle break
  // ——— 01 antenas no tijupá
  const ant = G.ant = new THREE.Group(); ship.add(ant);
  cyl(.28, .34, 6, M.steel, 22, 21.1, 0, ant); box(3, .2, 2.4, M.steel, 22, 22.6, 0, ant); box(3, .2, 2.4, M.steel, 22, 20.2, 0, ant);
  const radars = [];
  for (const [y, L] of [[23.2, 6.2], [20.8, 4.6]]) { const r = new THREE.Group(); r.position.set(22, y, 0); ant.add(r); cyl(.25, .3, .6, M.dark, 0, -.2, 0, r); box(L, .35, .32, M.radar, 0, .2, 0, r); radars.push(r); }
  for (const z of [-2.8, 2.8]) { cyl(.18, .22, 1.2, M.steel, 19, 18.75, z, ant); const d = sh(new THREE.Mesh(new THREE.SphereGeometry(.85, 24, 16), M.dome)); d.position.set(19, 19.9, z); ant.add(d); }
  for (const z of [-1.2, 1.2]) { cyl(.05, .05, .5, M.steel, 25.5, 18.4, z, ant); const m = sh(new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 8, 0, 7, 0, Math.PI / 2), M.dome)); m.position.set(25.5, 18.65, z); ant.add(m); }
  for (const [x, z] of [[24.5, 4.5], [24.5, -4.5], [21, 3.6], [21, -3.6]]) cyl(.035, .06, 4.2, M.dark, x, 20.3, z, ant, 8);
  const lamp = sh(new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), M.lamp)); lamp.position.set(22, 24.3, 0); ant.add(lamp); cyl(.05, .05, .9, M.steel, 22, 23.8, 0, ant);
  G.radars = radars;
  // ——— 02 guindastes de provisões (knuckle-boom, both sides, aft corners of the superstructure)
  const prov = G.prov = new THREE.Group(); ship.add(prov); G.cranes = [];
  for (const s of [1, -1]) {
    const base = new THREE.Group(); base.position.set(12.6, 14.5, s * 5.6); prov.add(base);
    cyl(.55, .7, 1.6, M.orange, 0, .8, 0, base);
    const slew = new THREE.Group(); slew.position.y = 1.6; base.add(slew); box(1.6, 1.1, 1.4, M.orange, 0, .55, 0, slew);
    const b1 = new THREE.Group(); b1.position.set(0, 1, 0); slew.add(b1); box(.6, .6, 6.4, M.orange, 0, 0, 3.0, b1);
    const b2 = new THREE.Group(); b2.position.set(0, 0, 6.2); b1.add(b2); box(.45, .45, 4.4, M.orange, 0, 0, 2.1, b2);
    beam([0, -.4, .4], [0, .1, 2.4], .14, M.steel, b1);
    const tip = new THREE.Object3D(); tip.position.set(0, 0, 4.3); b2.add(tip);
    G.cranes.push({ s, base, slew, b1, b2, tip });
  }
  // the pallet the starboard crane lifts (provisions), its cable
  G.pallet = new THREE.Group(); ship.add(G.pallet); box(1.6, .2, 1.2, M.wood, 0, .1, 0, G.pallet); box(1.4, .9, 1.0, M.cargo, 0, .65, 0, G.pallet);
  G.cable = sh(new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1, 6), M.dark)); ship.add(G.cable);
  // containers on the cargo deck
  for (const [x, z, c, h2] of [[-28, -5.5, M.c1, 0], [-28, 0, M.c2, 0], [-14, 5.5, M.c3, 0], [-14, -5.5, M.c1, 0], [-14, -5.5, M.c4, 1], [0, -5.5, M.c2, 0], [0, 0, M.c4, 0], [-14, 0, M.c3, 0]]) {
    const m = box(6.06, 2.59, 2.44, c, x, DECK + 1.3 + h2 * 2.6, z); m.userData.cont = true;
    for (let i = -2; i <= 2; i++) box(.06, 2.3, 2.46, c === M.c4 ? M.c4d : M.ribs, x + i * 1.2, DECK + 1.3 + h2 * 2.6, z);
  }
  // ——— 03 guindastes troller: rails along both sides + two gantries
  const trol = G.trol = new THREE.Group(); ship.add(trol); G.gantries = [];
  for (const s of [1, -1]) box(44, .25, .35, M.steel, -12, DECK + .13, s * 8.0);
  for (const gx of [-21, -7]) {
    const gg = new THREE.Group(); gg.position.set(gx, DECK, 0); trol.add(gg);
    for (const s of [1, -1]) { box(.7, 8.2, .7, M.yellow, -1.4, 4.35, s * 8.0, gg); box(.7, 8.2, .7, M.yellow, 1.4, 4.35, s * 8.0, gg); box(3.8, .9, .9, M.yellow, 0, .55, s * 8.0, gg); box(3.6, .6, .7, M.yellow, 0, 8.2, s * 8.0, gg); }
    box(.9, 1.1, 17, M.yellow, 0, 8.7, 0, gg);
    const trolley = new THREE.Group(); trolley.position.set(0, 8.0, 0); gg.add(trolley); box(1.6, .8, 1.4, M.dark, 0, 0, 0, trolley);
    const hook = sh(new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1, 6), M.dark)); trolley.add(hook);
    G.gantries.push({ g: gg, x0: gx, trolley, hook });
  }
  G.tcont = box(6.06, 2.59, 2.44, M.c3, 0, 0, 0, trol);
  // ——— 04 frames do ROV (two A-frames at the stern, an ROV in each)
  const rov = G.rov = new THREE.Group(); ship.add(rov); G.aframes = [];
  for (const zc of [4.4, -4.4]) {
    const hinge = new THREE.Group(); hinge.position.set(-36.5, DECK + .4, zc); rov.add(hinge);
    for (const dz of [-2.2, 2.2]) { bx([0, 0, dz], [0, 8.6, dz * .8], .75, M.yellow, hinge); box(1.4, .8, 1.2, M.yellow, 0, 0, dz, hinge); }
    box(1, 1, 5.2, M.yellow, 0, 8.8, 0, hinge); cyl(.55, .55, .5, M.dark, 0, 8.2, 0, hinge);
    bx([1.8, 0, 0], [0, 6, 0], .4, M.steel, hinge);
    const unit = new THREE.Group(); hinge.add(unit); unit.position.set(0, 4.2, 0);
    box(2.6, 1.7, 2.0, M.rovY, 0, 0, 0, unit); box(2.7, .5, 2.1, M.dark, 0, -1.0, 0, unit); box(2.62, .35, 2.02, M.dark, 0, .55, 0, unit);
    for (const [x, z] of [[1.1, .9], [1.1, -.9], [-1.1, .9], [-1.1, -.9]]) cyl(.22, .22, .3, M.dark, x, -.6, z, unit);
    const lens = sh(new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 8), M.glass)); lens.position.set(-1.32, 0, 0); unit.add(lens);
    const umb = sh(new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1, 6), M.umb)); hinge.add(umb);
    G.aframes.push({ hinge, unit, umb, zc });
  }
  // ——— 05 defensas (cylindrical, hung on both sides)
  const def = G.def = new THREE.Group(); ship.add(def); G.fenders = [];
  for (const s of [1, -1]) for (const x of (s > 0 ? [-32, -20, 7, 19] : [-32, -20, -8, 4, 16])) {
    const f = new THREE.Group(); const w = halfB(x); f.position.set(x, DECK - 1.0, s * (w + .62)); def.add(f);
    const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, 2.6, 24), M.rubber)); c.rotation.z = Math.PI / 2; f.add(c);
    for (const dx of [-1.32, 1.32]) { const r = sh(new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 6, 24), M.steel)); r.rotation.y = Math.PI / 2; r.position.x = dx; f.add(r); }
    for (const dx of [-.9, .9]) { const ch = sh(new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.4, 6), M.steel)); ch.position.set(dx, .9, -s * .3); ch.rotation.x = s * .25; f.add(ch); }
    G.fenders.push({ f, s, x, z0: f.position.z });
  }
  // ——— 06 marcas de calado (bow, midships, stern; both sides): decals that follow the hull
  const cal = G.cal = new THREE.Group(); ship.add(cal); G.marks = [];
  for (const s of [1, -1]) for (const x of [33, 0, -38.6]) {
    const y0 = .8, y1 = 6.6, h = y1 - y0, ym = (y0 + y1) / 2;
    const zA = sideZ(x, ym), dx = .3, dz = sideZ(x + dx, ym) - sideZ(x - dx, ym);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, h), M.marks); m.position.set(x, ym, s * (zA + .03));
    m.rotation.y = (s > 0 ? 0 : Math.PI) + s * Math.atan2(-dz, 2 * dx) * -1; m.renderOrder = 2; cal.add(m);
    G.marks.push({ m, s, x });
  }
  return { ship, G };
}

// draft-mark texture: white digits and bars (generic marks, metres), transparent background
export function marksTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.font = '700 46px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let m = 1; m <= 6; m++) { const y = 512 - (m - .8) / 5.8 * 512; g.fillText(m + 'M', 8, y); g.fillRect(84, y - 4, 36, 8); }
  for (let i = 0; i < 29; i++) { const y = 512 - (i * .2 + .2) / 5.8 * 512; if (i % 5 !== 4) g.fillRect(96, y - 2, 18, 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
