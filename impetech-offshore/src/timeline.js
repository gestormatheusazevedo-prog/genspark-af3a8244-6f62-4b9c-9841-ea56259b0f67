// One timeline drives picture, labels, subtitles and sound. Seconds. Ship coordinates in metres: x bow (+) to stern (−), y up, z starboard (+).
export const DUR = 135.0;
// narration: id → start (durations in voices/dur.json)
export const VO = [
  ['i1', 2.5], ['i2', 7.4],
  ['a1', 13.6], ['a2', 21.6],
  ['b1', 30.6], ['b2', 36.9],
  ['c1', 45.6], ['c2', 51.6],
  ['d1', 57.5], ['d2', 64.5],
  ['e1', 72.9], ['e2', 77.8],
  ['f1', 84.7], ['f2', 90.3],
  ['g1', 97.4], ['g2', 105.1], ['g3', 114.7], ['g4', 121.9],
  ['z1', 126.6],
].map(([id, t]) => ({ id, t }));
const vt = id => VO.find(v => v.id === id).t;

// the six stops: [group, start, end, line with the risk]
export const STOPS = [
  { g: 'ant', idx: '01', t0: 12.6, t1: 29.6, risk: vt('a2'), name: 'Antenas no tijupá', spec: 'Radar · AIS · GNSS · VHF · satélite', warn: 'Sem navegação, contato e socorro' },
  { g: 'prov', idx: '02', t0: 29.6, t1: 44.4, risk: vt('b2'), name: 'Guindastes de provisões', spec: 'Rancho, peças e ferramentas', warn: 'Logística trava, risco de acidente' },
  { g: 'trol', idx: '03', t0: 44.4, t1: 56.2, risk: vt('c2'), name: 'Guindastes troller', spec: 'Pórticos rolantes sobre trilhos', warn: 'A carga não sai do lugar' },
  { g: 'rov', idx: '04', t0: 56.2, t1: 71.6, risk: vt('d2'), name: 'Frames do ROV', spec: 'Lançamento e recuperação do ROV', warn: 'Operação submarina suspensa' },
  { g: 'def', idx: '05', t0: 71.6, t1: 83.6, risk: vt('e2'), name: 'Defensas', spec: 'Proteção do casco na acostagem', warn: 'Acostagem restrita até o reparo' },
  { g: 'cal', idx: '06', t0: 83.6, t1: 96.0, risk: vt('f2'), name: 'Marcas de calado', spec: 'Proa · meia-nau · popa', warn: 'Pode ser impedido de zarpar' },
];
export const T = {
  wave: 9.0,            // the six groups rise and settle once (preview)
  rust: 96.0,           // into the hull side: corrosion
  steps: [vt('g2') + 1.9, vt('g2') + 3.5, vt('g2') + 5.15, vt('g2') + 8.1],   // the four treatment steps start (synced to the words)
  irata: 114.4, ropes: vt('g3') + 2.6,
  end: 125.6, card: 130.6,
};

// camera keys: [t, eye, target, fov]
const orb = (tg, az, el, d) => { const A = az * Math.PI / 180, E = el * Math.PI / 180; return [tg[0] + d * Math.cos(E) * Math.sin(A), tg[1] + d * Math.sin(E), tg[2] + d * Math.cos(E) * Math.cos(A)]; };
const K = (t, eye, tg, fov = 34) => [t, [...eye, ...tg, fov]];
const C = [0, 8, 0];
export const CAM = [
  K(0, orb(C, 58, 24, 168), C), K(7.4, orb(C, 46, 26, 158), C), K(12.0, orb(C, 38, 26, 150), C),
  // 01 antenas: rise up the superstructure to the mast
  K(14.2, orb([21, 20.5, 0], 42, 14, 46), [21, 20.5, 0], 32), K(28.6, orb([21, 20.5, 0], 58, 18, 40), [21, 20.5, 0], 32),
  // 02 provisões: down to the crane on the starboard aft corner of the superstructure
  K(31.2, orb([7, 13, 4], -28, 22, 50), [7, 13, 4], 32), K(43.4, orb([7, 13, 4], -14, 24, 46), [7, 13, 4], 32),
  // 03 troller: the cargo deck, dolly aft along the rails
  K(46.0, orb([-6, 9, 0], -12, 36, 74), [-6, 9, 0], 32), K(55.2, orb([-14, 9, 0], -30, 38, 70), [-14, 9, 0], 32),
  // 04 ROV: low around the stern
  K(57.8, orb([-36, 8.5, 2], -62, 14, 52), [-36, 8.5, 2], 32), K(70.6, orb([-38, 6.5, 2], -88, 10, 50), [-38, 6.5, 2], 32),
  // 05 defensas: grazing along the starboard side
  K(73.0, [28, 26, 32], [7, 6, 10], 30), K(79.6, [21, 24, 32], [5, 6, 10], 30), K(82.6, [10, 11, 40], [-20, 6, 9], 30),
  // 06 calado: at the waterline, bow → midships
  K(85.2, [44, 5.0, 24], [32, 4.0, 6], 30), K(89.8, [40, 5.0, 25], [30, 4.0, 6.5], 30), K(91.4, [6, 5.0, 30], [-2, 4.0, 9], 30), K(95.4, [3, 5.0, 29], [-3, 4.0, 9], 30),
  // corrosion: push into the hull side panel
  K(98.0, [-7, 5.3, 26], [-7, 5.1, 9], 30), K(113.6, [-7, 5.1, 19.5], [-7, 5.1, 9], 30),
  // IRATA: the climber on two ropes
  K(115.6, [3, 7.0, 25], [-6, 6.4, 9.4], 30), K(124.8, [1, 8.6, 24], [-6, 6.8, 9.4], 30),
  // pull back: the whole ship, high three-quarter
  K(128.4, orb(C, 34, 30, 240), C, 34), K(DUR, orb(C, 28, 32, 250), C, 34),
];
