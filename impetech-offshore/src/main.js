// Impetech · Manutenção de embarcações de apoio offshore — Exploded Teardown, 1080×1920. render(t) draws one frame; everything is a function of t.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eio, eo, track } from '/core/lib.js';
import { buildShip, marksTexture, halfB, DECK, WL } from './ship.js';
import { initOverlay, drawOverlay, overlayTexts } from './overlay.js';
import { DUR, VO, STOPS, T, CAM } from './timeline.js';

const W = 1080, H = 1920, Q = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, W / H, .5, 2000);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 1.5, ao: false });
post.bloom.strength = .28; post.bloom.radius = .5; post.bloom.threshold = 1.5;
post.vig.uniforms.amt.value = .36; post.vig.uniforms.contrast.value = .08; post.vig.uniforms.warm.value = .06;
{ // graphite seamless, cool towards the bottom
  const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d');
  const gr = g.createRadialGradient(270, 380, 40, 270, 480, 760); gr.addColorStop(0, '#363a40'); gr.addColorStop(.5, '#22252a'); gr.addColorStop(1, '#0c0d10');
  g.fillStyle = gr; g.fillRect(0, 0, 540, 960); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/photo_studio_loft_hall_2k.hdr');
hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(hdr).texture; scene.environmentIntensity = .42;
RectAreaLightUniformsLib.init();
const key = new THREE.DirectionalLight('#fff1e2', 2.0); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
Object.assign(key.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 20, far: 400 }); key.shadow.bias = -.0004; key.shadow.normalBias = .05; key.shadow.radius = 4;
scene.add(key, key.target);
const rim = new THREE.RectAreaLight('#dfe9ff', 3.2, 160, 50); scene.add(rim);
scene.add(new THREE.HemisphereLight('#c9d3e0', '#1a1712', .22));

// ---------- materials ----------
const P = (c, r, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, ...o });
const marksTex = marksTexture();
const M = {
  hull: P('#ffffff', .5, { vertexColors: true, clearcoat: .35, clearcoatRoughness: .4 }),
  hullTop: P('#1d3b70', .5, { clearcoat: .3, side: THREE.DoubleSide }), wall: P('#c9ced6', .6, { side: THREE.DoubleSide }),
  deck: P('#5c6068', .8), mark: P('#e8c34a', .6), white: P('#eef0f2', .45, { clearcoat: .2 }), glass: P('#0e1622', .08, { metalness: .3, clearcoat: 1 }),
  stack: P('#3a3f47', .5), steel: P('#b9bec5', .3, { metalness: .9 }), dark: P('#202226', .5), radar: P('#f2f2f0', .35),
  dome: P('#f4f4f2', .3, { clearcoat: .5 }), lamp: new THREE.MeshStandardMaterial({ color: '#331100', emissive: '#ff9a3c', emissiveIntensity: 3 }),
  orange: P('#e2641f', .45, { clearcoat: .3 }), wood: P('#a57a4a', .8), cargo: P('#cdbb92', .85),
  c1: P('#2e5c9a', .55, { metalness: .4 }), c2: P('#a83a2e', .55, { metalness: .4 }), c3: P('#8a9099', .5, { metalness: .5 }), c4: P('#3d7a5a', .55, { metalness: .4 }),
  ribs: P('#00000022', .6, { transparent: true, opacity: .25 }), c4d: P('#2e5e45', .6),
  yellow: P('#f2b705', .42, { clearcoat: .35 }), rovY: P('#f5c518', .45, { clearcoat: .3 }), umb: P('#f0f0f0', .5),
  rubber: P('#1c1d1f', .9), marks: new THREE.MeshStandardMaterial({ map: marksTex, transparent: true, roughness: .6, emissive: '#f5b820', emissiveMap: marksTex, emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  orangeSuit: P('#ff6a13', .65), helmet: P('#f5f5f2', .35, { clearcoat: .6 }), rope: P('#f5b820', .6), ropeB: P('#e8e2d0', .7), skin: P('#c98f6a', .6),
};
const { ship, G } = buildShip(M);
scene.add(ship);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.ShadowMaterial({ color: '#000000', opacity: .42 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
// water sheet (only for the ROV and the draft marks): a thin glass plane at the waterline
const water = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshPhysicalMaterial({ color: '#1f6f9e', roughness: .15, transparent: true, opacity: 0, depthWrite: false, clearcoat: 1 }));
water.rotation.x = -Math.PI / 2; water.position.y = WL; water.renderOrder = 3; scene.add(water);
// each group's own copies of the materials, so it can darken alone when it "stops"
const groupMats = {};
for (const k of ['ant', 'prov', 'trol', 'rov', 'def', 'cal']) {
  const list = []; G[k].traverse(o => { if (o.isMesh) { const m = o.material.clone(); o.material = m; list.push({ m, c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null }); } }); groupMats[k] = list;
}
const MARKS = groupMats.cal;
const setDim = (k, d) => { for (const { m, c } of groupMats[k]) { m.color.copy(c).lerp(new THREE.Color('#2a2c30'), d * .72); } };

// ---------- corrosion panel: a canvas decal on the starboard side, midships ----------
const PX0 = -12.5, PX1 = -1.5, PY0 = 3.3, PY1 = 6.9;
const pc = document.createElement('canvas'); pc.width = 1408; pc.height = 460; const pg = pc.getContext('2d');
const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
const panel = new THREE.Mesh(new THREE.PlaneGeometry(PX1 - PX0, PY1 - PY0), new THREE.MeshPhysicalMaterial({ map: ptex, roughness: .55, clearcoat: .2, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
panel.position.set((PX0 + PX1) / 2, (PY0 + PY1) / 2, 9.035); scene.add(panel); panel.renderOrder = 2;
const RUST = []; { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) RUST.push({ x: 60 + r() * 1290, y: 40 + r() * 380, r: 18 + r() * 60, k: r(), drip: r() > .5 ? 40 + r() * 120 : 0 }); }
const yWL = (WL - PY0) / (PY1 - PY0); // fraction of the panel below the waterline
function paintPanel(t) {
  const g = pg, w = pc.width, h = pc.height; g.clearRect(0, 0, w, h);
  const grow = seg(t, T.rust + .8, T.rust + 8), st = T.steps, wipe = (i, x) => x < seg(t, st[i], st[i] + 1.5) * (w + 120) - 60;
  const yw = h * (1 - yWL);
  const coat = (x0, x1, top, bot) => { g.fillStyle = top; g.fillRect(x0, 0, x1 - x0, yw); g.fillStyle = bot; g.fillRect(x0, yw, x1 - x0, h - yw); };
  // stripes of the four layers, left → right wipes (each step covers the one before)
  const cut = i => Math.max(0, Math.min(w, seg(t, st[i], st[i] + 1.5) * (w + 120) - 60));
  coat(0, w, '#1d3b70', '#8e2c22');
  // rust (grows during g1); after the blast it is gone where the wipe passed
  const blast = cut(1);
  for (const R of RUST) { if (R.k > grow * 1.1) continue; const rr = R.r * ss(seg(grow, R.k * .9, R.k * .9 + .25)); if (rr <= 0 || R.x < blast) continue;
    const gr = g.createRadialGradient(R.x, R.y, 0, R.x, R.y, rr); gr.addColorStop(0, 'rgba(120,58,22,.95)'); gr.addColorStop(.6, 'rgba(150,78,30,.75)'); gr.addColorStop(1, 'rgba(150,78,30,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(R.x, R.y, rr * 1.2, rr, 0, 0, 7); g.fill();
    if (R.drip) { const dg = g.createLinearGradient(0, R.y, 0, R.y + R.drip * grow); dg.addColorStop(0, 'rgba(130,62,24,.7)'); dg.addColorStop(1, 'rgba(130,62,24,0)'); g.fillStyle = dg; g.fillRect(R.x - 5, R.y, 10, R.drip * grow); } }
  // 1 inspection: amber rings on every spot + a measuring grid
  const k1 = seg(t, st[0], st[0] + .9) * (1 - seg(t, st[1] - .2, st[1] + .4));
  if (k1 > 0) { g.save(); g.globalAlpha = k1; g.strokeStyle = '#f5b820'; g.lineWidth = 5;
    for (const R of RUST) if (R.k <= 1 && R.x >= blast) { g.beginPath(); g.arc(R.x, R.y, R.r * 1.35 + 8, 0, 7); g.stroke(); }
    g.globalAlpha = k1 * .35; g.lineWidth = 2; for (let x = 0; x < w; x += 88) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 88) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.restore(); }
  // 2 blasted steel, 3 primer, 4 finish (the original colours)
  const steel = (x0, x1) => { g.fillStyle = '#9a9ea4'; g.fillRect(x0, 0, x1 - x0, h); g.fillStyle = 'rgba(60,62,66,.25)'; for (let i = 0; i < 900; i++) { const x = x0 + ((i * 97.3) % Math.max(1, x1 - x0)), y = (i * 53.7) % h; g.fillRect(x, y, 2, 2); } };
  const b = cut(1), p = cut(2), f = cut(3);
  if (b > 0) steel(0, b);
  if (p > 0) { g.fillStyle = '#7d5a4e'; g.fillRect(0, 0, p, h); }
  if (f > 0) coat(0, f, '#1d3b70', '#8e2c22');
  // the tool at each wipe front (a bright edge)
  for (let i = 1; i <= 3; i++) { const x = cut(i); if (x > 0 && x < w) { const gr = g.createLinearGradient(x - 40, 0, x + 6, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, i === 1 ? 'rgba(255,240,210,.85)' : 'rgba(255,255,255,.5)'); g.fillStyle = gr; g.fillRect(x - 40, 0, 46, h); } }
  ptex.needsUpdate = true;
  panel.material.opacity = clamp(seg(t, T.rust - .5, T.rust + .2)) * (1 - seg(t, T.end + 2, T.end + 3));
}

// ---------- the IRATA rope access technician: two independent ropes from the bulwark ----------
const rig = new THREE.Group(); scene.add(rig);
const ropes = []; for (const dx of [-.35, .35]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6), M.ropeB); r.castShadow = true; rig.add(r); ropes.push({ r, dx }); }
const man = new THREE.Group(); rig.add(man);
{ const sh = m => { m.castShadow = true; return m; }, cap = (r, l, mat, x, y, z, rx = 0, rz = 0) => { const m = sh(new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 12), mat)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); man.add(m); return m; };
  cap(.24, .55, M.orangeSuit, 0, 0, 0); const hd = sh(new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), M.skin)); hd.position.set(0, .62, .02); man.add(hd);
  const hm = sh(new THREE.Mesh(new THREE.SphereGeometry(.19, 16, 12, 0, 7, 0, Math.PI * .55), M.helmet)); hm.position.set(0, .66, 0); man.add(hm);
  cap(.1, .55, M.orangeSuit, -.12, -.72, .18, -.9); cap(.1, .55, M.orangeSuit, .12, -.72, .18, -.7);
  cap(.08, .45, M.orangeSuit, -.28, .1, -.25, 1.2); man.userData.arm = cap(.08, .45, M.orangeSuit, .28, .1, -.25, 1.3);
  const roller = sh(new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .4, 10), M.yellow)); roller.rotation.z = Math.PI / 2; roller.position.set(.3, .2, -.55); man.add(roller); man.userData.roller = roller;
  const harn = new THREE.Mesh(new THREE.TorusGeometry(.26, .04, 6, 16), M.dark); harn.rotation.x = Math.PI / 2; harn.position.y = -.25; man.add(harn); }
const RX = -6.5, RTOP = DECK + 1.35, RZ = halfB(RX) + .05;
function setRig(t) {
  const vis = seg(t, T.irata - .4, T.irata + .3) * (1 - seg(t, T.end + 3, T.end + 4)); rig.visible = vis > 0;
  if (!rig.visible) return;
  const y = lerp(RTOP - .6, 5.4, eio(seg(t, T.irata + .2, T.irata + 4.2))) + Math.sin(t * 1.3) * .03;
  man.position.set(RX, y, RZ + .55); man.rotation.y = Math.PI;
  const paint = seg(t, T.irata + 4.2, T.end); man.userData.roller.position.x = .3 + Math.sin(paint * 30) * .25 * (paint > 0 ? 1 : 0);
  for (const { r, dx } of ropes) { const top = new THREE.Vector3(RX + dx, RTOP, RZ + .08), bot = new THREE.Vector3(RX + dx * .6, 1.0, RZ + .35); r.position.copy(top).add(bot).multiplyScalar(.5); r.scale.y = top.distanceTo(bot); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), bot.clone().sub(top).normalize()); }
  const hl = seg(t, T.ropes, T.ropes + .4) * (1 - seg(t, T.ropes + 4, T.ropes + 4.6)); for (const { r } of ropes) r.material = hl > .5 ? M.rope : M.ropeB;
}

// ---------- motion ----------
const LIFT = { ant: [0, 4.2, 0], prov: [0, 3.6, 0], trol: [0, 4.4, 0], rov: [-1.5, 3.6, 0], def: [0, 0, 2.4], cal: [0, 0, 1.0] };
const stopOf = k => STOPS.find(s => s.g === k);
function liftE(k, t) {
  const S = stopOf(k);
  const a = eio(seg(t, S.t0 + .5, S.t0 + 1.9)) * (1 - eio(seg(t, S.t1 - 1.6, S.t1 - .4)));
  const i = STOPS.indexOf(S), wv = ss(seg(t, T.wave + i * .18, T.wave + i * .18 + .7)) * (1 - ss(seg(t, T.wave + 1.8 + i * .12, T.wave + 2.6 + i * .12))) * .55;
  const end = eio(seg(t, T.end + .6 + i * .15, T.end + 1.8 + i * .15)) * .45;
  return Math.max(a, wv, end);
}
const riskE = (k, t) => { const S = stopOf(k); return ss(seg(t, S.risk, S.risk + .6)) * (1 - ss(seg(t, S.t1 - 1.8, S.t1 - 1.0))); };
function animate(t) {
  for (const k of Object.keys(LIFT)) {
    const e = liftE(k, t), fl = e > .3 ? Math.sin(t * 1.9 + k.length) * .06 * e : 0;
    if (k === 'def') { for (const F of G.fenders) { const S = stopOf('def'), wave = eio(seg(t, S.t0 + .5 + (F.x + 32) / 48 * .9, S.t0 + 1.7 + (F.x + 32) / 48 * .9)) * (1 - eio(seg(t, S.t1 - 1.6, S.t1 - .4)));
        const ee = Math.max(wave, liftE('def', t) * (t < S.t0 || t > S.t1 ? 1 : 0)); F.f.position.z = F.z0 + F.s * 2.4 * ee; } continue; }
    if (k === 'cal') { for (const Mk of G.marks) Mk.m.position.z = Math.sign(Mk.m.position.z) * (Math.abs(Mk.m.userData.z0 ??= Math.abs(Mk.m.position.z)) + 1.0 * e); continue; }
    const L = LIFT[k]; G[k].position.set(L[0] * e, L[1] * e + fl, L[2] * e);
    setDim(k, riskE(k, t));
  }
  setDim('def', riskE('def', t)); setDim('cal', riskE('cal', t) * .4);
  // radars turn all the time (one real motion that never stops)
  G.radars[0].rotation.y = t * 2.2; G.radars[1].rotation.y = -t * 1.6 + 1;
  // 02: the starboard crane slews and lifts a pallet from the cargo deck and lands it on the other side of the rail
  { const S = stopOf('prov'), cr = G.cranes[0], k1 = eio(seg(t, S.t0 + 2.4, S.t0 + 4.4)), k2 = eio(seg(t, S.t0 + 4.6, S.t0 + 7.6)), k3 = eio(seg(t, S.t0 + 7.8, S.t0 + 9.6));
    cr.slew.rotation.y = lerp(.25, -1.75, k1) + lerp(0, 1.9, k2); cr.b1.rotation.x = lerp(-.35, -.15, k2); cr.b2.rotation.x = lerp(1.2, .9, k2);
    for (const c of G.cranes.slice(1)) { c.slew.rotation.y = -.25; c.b1.rotation.x = -.35; c.b2.rotation.x = 1.2; }
    const back = eio(seg(t, S.t1 - 1.8, S.t1 - .4)); cr.slew.rotation.y *= 1 - back; cr.b1.rotation.x = lerp(cr.b1.rotation.x, -.35, back); cr.b2.rotation.x = lerp(cr.b2.rotation.x, 1.2, back);
    ship.updateMatrixWorld(true); const tip = cr.tip.getWorldPosition(new THREE.Vector3()); ship.worldToLocal(tip);
    const rest = new THREE.Vector3(4.5, DECK + .02, 3.2), pick = seg(t, S.t0 + 4.4, S.t0 + 4.9);
    const L = lerp(5.2, 2.8, eio(seg(t, S.t0 + 4.9, S.t0 + 6.4))) + 3.0 * k3;
    const hang = new THREE.Vector3(tip.x, tip.y - L - 1.1, tip.z);
    const p = rest.clone().lerp(hang, pick); G.pallet.position.copy(p);
    G.pallet.visible = t > S.t0 - .5 && t < S.t1 - 1.6;
    const cTop = tip, cBot = p.clone().add(new THREE.Vector3(0, 1.1, 0)); const CL = Math.max(.05, cTop.distanceTo(cBot));
    G.cable.visible = G.pallet.visible && t > S.t0 + 2.2; G.cable.scale.y = CL; G.cable.position.copy(cTop).add(cBot).multiplyScalar(.5); G.cable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cBot.clone().sub(cTop).normalize()); }
  // 03: the aft gantry rolls along the rails with a container on its hook
  { const S = stopOf('trol'), g0 = G.gantries[1], k = eio(seg(t, S.t0 + 2.6, S.t0 + 7.4)), lift = eio(seg(t, S.t0 + 1.8, S.t0 + 2.6)) * (1 - eio(seg(t, S.t0 + 7.4, S.t0 + 8.2)));
    for (const gg of G.gantries) gg.g.position.x = gg.x0; g0.g.position.x = g0.x0 + lerp(0, 9, k) * (t < S.t1 + 1 ? 1 : 0);
    const cy = DECK + 1.3 + lift * 2.2, hookTop = 8.0 - .4, ropeL = (DECK + hookTop) - (cy + 1.3);
    g0.hook.scale.y = Math.max(.05, ropeL); g0.hook.position.y = -.4 - ropeL / 2;
    G.tcont.position.set(g0.g.position.x, cy, 0); G.gantries[0].hook.scale.y = 1.6; G.gantries[0].hook.position.y = -1.2; }
  // 04: the starboard A-frame tilts aft over the stern and pays out the ROV into the water
  { const S = stopOf('rov'), af = G.aframes[0], tilt = eio(seg(t, S.t0 + 2.4, S.t0 + 4.6)) * (1 - eio(seg(t, S.t1 - 3.2, S.t1 - 1.6)));
    const down = eio(seg(t, S.t0 + 4.6, S.t0 + 7.6)) * (1 - eio(seg(t, S.t1 - 4.6, S.t1 - 3.2)));
    for (const a of G.aframes) { a.hinge.rotation.z = 0; a.unit.position.set(0, 4.2, 0); a.umb.visible = false; }
    af.hinge.rotation.z = .85 * tilt;
    const apex = new THREE.Vector3(0, 8.2, 0), depth = down * 9.5;
    // the ROV hangs straight down in world space from the apex sheave
    af.hinge.updateMatrixWorld(true); const wa = apex.clone().applyMatrix4(af.hinge.matrixWorld);
    const hangW = new THREE.Vector3(wa.x, wa.y - 3.4 - depth, wa.z);
    const local = af.hinge.worldToLocal(hangW.clone()); const blend = tilt; const rest = new THREE.Vector3(0, 4.2, 0);
    af.unit.position.copy(rest.clone().lerp(local, blend)); af.unit.rotation.z = -af.hinge.rotation.z * blend;
    af.umb.visible = tilt > .02; const a0 = apex, b0 = af.unit.position.clone().add(new THREE.Vector3(0, .9, 0)); const L = Math.max(.05, a0.distanceTo(b0));
    af.umb.scale.y = L; af.umb.position.copy(a0).add(b0).multiplyScalar(.5); af.umb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b0.clone().sub(a0).normalize()); }
  // 05: one fender meets a pier leg and compresses
  { const S = stopOf('def'), k = eio(seg(t, S.t0 + 3.2, S.t0 + 4.4)) * (1 - eio(seg(t, S.t0 + 6.4, S.t0 + 7.4))); const F = G.fenders.find(f => f.s > 0 && f.x === 7);
    F.f.children[0].scale.set(1, 1, 1 - .38 * k); pier.position.set(7, 1.9, lerp(24, F.f.position.z + .6 * (1 - .38 * k) + 1.1, eio(seg(t, S.t0 + 2.4, S.t0 + 4.4)) * (1 - eio(seg(t, S.t0 + 6.4, S.t0 + 7.6))))); pier.visible = t > S.t0 + 2.3 && t < S.t0 + 7.7; }
  // 06: the marks glow; the water sheet shows where the hull is immersed
  { const S = stopOf('cal'), g1 = seg(t, S.t0 + 1.6, S.t0 + 2.4) * (1 - seg(t, S.t1 - 1.4, S.t1 - .6)); for (const { m } of MARKS) m.emissiveIntensity = 1.4 * g1; }
  const D4 = stopOf('rov'), D6 = stopOf('cal');
  const wv = Math.max(seg(t, D4.t0 + 4.0, D4.t0 + 5.0) * (1 - seg(t, D4.t1 - 1.4, D4.t1 - .4)), seg(t, D6.t0 + .8, D6.t0 + 1.8) * (1 - seg(t, D6.t1 - 1.0, D6.t1)));
  water.material.opacity = .42 * wv; water.visible = wv > 0; water.position.y = WL + Math.sin(t * .9) * .05;
}
const pier = new THREE.Mesh(new THREE.BoxGeometry(6, 8, 2.2), P('#8c8f94', .85)); pier.castShadow = pier.receiveShadow = true; scene.add(pier); pier.visible = false;

// ---------- camera ----------
const camTrack = track(CAM);
const tmp = new THREE.Vector3();
function setCamera(t) {
  const [ex, ey, ez, tx, ty, tz, fov] = camTrack(t);
  camera.position.set(ex, ey, ez); camera.fov = fov; camera.lookAt(tx, ty, tz); camera.updateProjectionMatrix();
  const dist = Math.hypot(ex - tx, ey - ty, ez - tz);
  post.dof.focus = dist; post.dof.aper = 22 * dist; post.dof.maxCoc = 9;
  const A = Math.atan2(ex - tx, ez - tz), la = A - .8;
  key.position.set(tx + 120 * Math.sin(la), 160, tz + 120 * Math.cos(la)); key.target.position.set(tx * .5, 6, tz * .5);
  rim.position.set(130 * Math.sin(A + 2.7), 60, 130 * Math.cos(A + 2.7)); rim.lookAt(0, 8, 0);
}

// ---------- events for the mixer ----------
const EV = [];
for (const S of STOPS) { EV.push({ t: S.t0 + .5, type: 'lift', g: S.g }, { t: S.t0 + .9, type: 'label' }, { t: S.risk + .05, type: 'warn' }, { t: S.t1 - 1.6, type: 'land', g: S.g }, { t: S.t0 - .2, type: 'move' }); }
const SP = stopOf('prov'), STR = stopOf('trol'), SR = stopOf('rov'), SD = stopOf('def');
EV.push({ t: SP.t0 + 2.4, type: 'slew', d: 2 }, { t: SP.t0 + 4.6, type: 'winch', d: 3 }, { t: SP.t0 + 9.6, type: 'thud' });
EV.push({ t: STR.t0 + 1.8, type: 'winch', d: .8 }, { t: STR.t0 + 2.6, type: 'roll', d: 4.8 }, { t: STR.t0 + 8.2, type: 'thud' });
EV.push({ t: SR.t0 + 2.4, type: 'hydraulic', d: 2.2 }, { t: SR.t0 + 4.6, type: 'winch', d: 3 }, { t: SR.t0 + 6.6, type: 'splash' }, { t: SR.t1 - 3.2, type: 'hydraulic', d: 1.6 });
for (const F of G.fenders) if (F.s > 0) EV.push({ t: +(SD.t0 + .5 + (F.x + 32) / 48 * .9).toFixed(3), type: 'rubber', pan: clamp(F.x / 40, -1, 1) });
EV.push({ t: SD.t0 + 4.3, type: 'squeeze' });
EV.push({ t: T.wave, type: 'wave' }, { t: T.rust + 1.0, type: 'crack' }, { t: T.irata + .2, type: 'rope', d: 4 }, { t: T.ropes, type: 'clip' }, { t: T.end, type: 'pull' }, { t: T.card, type: 'card' });
T.steps.forEach((s, i) => EV.push({ t: s, type: 'step', n: i }));
EV.push({ t: T.steps[1], type: 'blast', d: 1.5 }, { t: T.steps[2], type: 'roller', d: 1.5 }, { t: T.steps[3], type: 'roller', d: 1.5 }, { t: T.irata + 4.4, type: 'roller', d: 5 });
VO.forEach(v => EV.push({ t: v.t, type: 'vo', id: v.id }));
EV.sort((a, b) => a.t - b.t); window.EV = EV; window.DUR = DUR;

await initOverlay();
window.render = t => {
  animate(t); paintPanel(t); setRig(t); setCamera(t);
  post.composer.render();
  drawOverlay(t, camera, { G, W, H });
};
window.TEXTS = () => overlayTexts();
await document.fonts.ready;
window.render(Number(Q.get('t') || 0));
window.READY = true;
