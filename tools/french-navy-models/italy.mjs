// The inside of Cavour, Trieste and Todaro, for interactives/italian-navy/inside/*.glb
// Usage: node italy.mjs <Italian ships folder> <out folder> [cavour_cut cavour_hangar trieste_cut trieste_dock todaro_cut]
// Big spaces use published sizes: hangar 134 x 21 m (Cavour), hangar 107.8 x 21 m, garage 55 x 18 m and dock 50 x 15 m (Trieste).
import * as T from 'three';
import { Kit } from './kit.mjs';
import * as I from './inside.mjs';
const { Cut, frames, lampStrip, truck, craft, screen, seat, rack, cabin, mess, galley, ward, theatre, ops, store, shop, tanks, turbine, gear, diesel, eng, met, RED, YEL, DARK, BLK, CUT, STEEL, WHITE } = I;
const V = (x, y, z) => new T.Vector3(x, y, z);

// a long hall seen whole or from its cut middle line. gaps: [from, to, side] = door to a deck-edge lift
function hall(k, both, { x0, x1, y, h, w, floor = '#5b6468', wall = '#dcdfda', lanes = 1, gaps = [], step = 3, lamp = 2.6 }) {
  const z0 = both ? -w : 0;
  k.quad(V(x0, y, w), V(x1, y, w), V(x1, y, z0), V(x0, y, z0), floor, { r: 0.32 }); k.quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, w), V(x0, h, w), '#c5c9c4', { res: 2.2 });
  for (const s of both ? [1, -1] : [1]) {
    const z = s * w, g = gaps.filter((q) => q[2] === s), S = [x0, ...g.flatMap((q) => [q[0], q[1]]), x1], quad = (a, b, y0, y1, c) => (s > 0 ? k.quad(V(b, y0, z), V(a, y0, z), V(a, y1, z), V(b, y1, z), c) : k.quad(V(a, y0, z), V(b, y0, z), V(b, y1, z), V(a, y1, z), c));
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; if (b - a < 0.1) continue; if (i % 2 === 0) { quad(a, b, y, h, wall); frames(k, a + 1.2, b - 0.8, y, h, z, '#c4c9c3', step, s); } else { quad(a, b, h - 0.8, h, wall); for (const q of [a, b]) k.box(q - 0.16, q + 0.16, y, h, s > 0 ? w - 0.3 : -w, s > 0 ? w : -w + 0.3, YEL); k.box(a, b, y + 0.005, y + 0.02, s > 0 ? w - 0.7 : -w + 0.1, s > 0 ? w - 0.1 : -w + 0.7, YEL); if (!both) quad(a, b, y, h - 0.8, '#aeb7ba'); } }
    k.pipe([[x0, h - 0.55, s * (w - 1)], [x1, h - 0.55, s * (w - 1)]], 0.09, RED, { res: 6 }); k.pipe([[x0, h - 0.55, s * (w - 1.5)], [x1, h - 0.55, s * (w - 1.5)]], 0.06, '#7d8a86', { res: 6 });
  }
  k.quad(V(x0, y, w), V(x0, y, z0), V(x0, h, z0), V(x0, h, w), wall); k.quad(V(x1, y, z0), V(x1, y, w), V(x1, h, w), V(x1, h, z0), wall);
  for (let x = x0 + 1.5; x < x1; x += step) k.box(x - 0.08, x + 0.08, h - 0.45, h, z0, w, '#aeb4ae', { skip: 'Y', res: 3 });
  for (let x = x0 + 3; x < x1; x += 6) for (const z of both ? [-w * 0.7, -w * 0.24, w * 0.24, w * 0.7] : [w * 0.3, w * 0.75]) lampStrip(k, x, h - 0.47, z, 2.2, 0.36, 'x', lamp);
  if (lanes) { for (const z of both ? [-0.2, 0.2] : [0.25]) k.box(x0 + 1, x1 - 1, y, y + 0.008, z - 0.06, z + 0.06, YEL, { skip: 'yxXzZ' }); for (let x = x0 + 3; x < x1; x += 2.6) for (let z = both ? -w + 2 : 2; z < w - 1; z += 2.6) k.cyl([x, y, z], [x, y + 0.01, z], 0.09, 0.09, '#2f3835', { seg: 8 }); }
}
// fire curtains between the parts of the hangar, rolled up under the roof
const curtain = (k, x, h, w, both) => { k.cyl([x, h - 0.7, both ? -w + 0.4 : 0], [x, h - 0.7, w - 0.4], 0.3, 0.3, '#c9782a', { seg: 14, res: 2 }); for (const s of both ? [-1, 1] : [1]) k.box(x - 0.2, x + 0.2, h - 7, h - 0.4, s > 0 ? w - 0.62 : -w + 0.42, s > 0 ? w - 0.42 : -w + 0.62, '#c9782a'); };
const gearAlong = (k, x0, x1, y, w, both, skip = () => 0) => { let i = 0; for (let x = x0 + 3; x < x1 - 3; x += 6.2, i++) for (const s of both ? [1, -1] : [1]) { if (skip(x, s)) continue; const z = s * (w - 0.85); if ((i + (s > 0)) % 3 === 0) { k.cyl([x, y, z], [x, y + 0.95, z], 0.2, 0.2, RED, { seg: 14, r: 0.35 }); k.box(x + 0.6, x + 1.3, y + 1.2, y + 2, s > 0 ? w - 0.62 : -w + 0.42, s > 0 ? w - 0.42 : -w + 0.62, RED, { b: 0.03 }); } else if ((i + (s > 0)) % 3 === 1) for (let j = 0; j < 2; j++) { k.box(x + j * 1.3 - 0.55, x + j * 1.3 + 0.55, y + 0.1, y + 1.15, z - 0.3, z + 0.3, j ? '#2d5c8a' : RED, { b: 0.03 }); for (let q = 0; q < 4; q++) k.box(x + j * 1.3 - 0.48, x + j * 1.3 + 0.48, y + 0.2 + q * 0.22, y + 0.37 + q * 0.22, s > 0 ? z - 0.32 : z + 0.3, s > 0 ? z - 0.3 : z + 0.32, '#d9dcd8'); } else { k.box(x - 1, x + 1, y + 0.82, y + 0.9, z - 0.35, z + 0.35, '#8a5a34'); for (const q of [-0.9, 0.9]) k.box(x + q - 0.05, x + q + 0.05, y, y + 0.82, z - 0.3, z + 0.3, STEEL); k.box(x - 0.6, x - 0.1, y + 0.9, y + 1.25, z - 0.2, z + 0.2, '#5f8aa8', { b: 0.04 }); } } };

// ---------------------------------------------------------------- Cavour
const CAV = { x0: 36, x1: 170, y: 7.6, h: 13.8, w: 10.5, gaps: [[59.8, 74.5, 1]] };
function cavHangar(k, both) {
  hall(k, both, CAV); const { y, h, w } = CAV; for (const x of [70 + 11, 112, 143]) curtain(k, x, h, w, both); gearAlong(k, 36, 170, y, w, both, (x, s) => s > 0 && x > 56 && x < 77);
  // forward lift: a platform inside the deck, with its yellow frame and the shaft above
  const L = [145.8, 168.8, both ? -2.2 : 0, 10.2]; k.box(L[0], L[1], y + 0.004, y + 0.03, L[2], L[3], '#4c5558', { skip: 'y', res: 1.4 }); for (const [a, b, c, d] of [[L[0], L[1], L[2], L[2] + 0.2], [L[0], L[0] + 0.2, L[2], L[3]], [L[1] - 0.2, L[1], L[2], L[3]]]) k.box(a, b, y + 0.03, y + 0.045, c, d, YEL, { skip: 'y' });
  for (const x of [L[0], L[1]]) k.box(x - 0.15, x + 0.15, y, h, 9.9, 10.3, YEL);
}
const cavour_hangar = () => { const k = new Kit({ res: 1.05 }); cavHangar(k, 1); return [k, { rays: 80, depth: 4, sky: (d) => (d.y > -0.1 ? 1 : 0.25) }]; };
async function cavour_cut() {
  const k = new Kit({ res: 1.45 }), c = new Cut(k, await I.hull('cavour', /^Hull_mesh/)); c.deck = 13.9; cavHangar(k, 0);
  c.edge(36, 170, 7.4, 7.6); c.edge(36, 170, 13.8, 14.1); for (const x of [36, 170]) c.edge(x - 0.08, x + 0.08, 7.6, 14);
  // deck between the hangar and the flight deck
  c.row(12, 60, 14.25, 16.85, 10, '#c9b9a0', shop); c.row(60, 100, 14.25, 16.85, 9, '#e0d4bd', cabin); c.row(100, 145, 14.25, 16.85, 8, '#aebfd2', ops); c.row(169, 214, 14.25, 16.85, 10, '#e0d4bd', cabin);
  { const z = c.bay(214, 232, 13.0, 16.6, '#b3bfc1', { d: 5 }); if (z) { c.frame(214, 232, 13.0, 16.6); for (const x of [219, 225]) k.cyl([x, 13, 1.6], [x, 14.3, 1.6], 0.75, 0.6, '#4d5a5e', { seg: 20 }); } }
  c.deck = 0; c.row(10, 36, 10.9, 14.1, 5, '#d0cdb8', shop); c.row(10, 36, 7.6, 10.8, 5, '#d6c69e', shop); c.row(170, 212, 10.9, 14.1, 11, '#e0d4bd', cabin); c.row(170, 206, 7.6, 10.8, 10, '#e0d4bd', cabin);
  // below the hangar: kitchens, dining, hospital, then cabins
  c.row(14, 34, 4.9, 7.4, 4, '#b7cbd3', store); c.row(34, 54, 4.9, 7.4, 4, '#d3dadb', galley); c.row(54, 92, 4.9, 7.4, 6, '#ead9ae', mess); c.row(92, 114, 4.9, 7.4, 4, '#d6ebea', ward); c.row(114, 124, 4.9, 7.4, 2, '#bfe0de', theatre); c.row(124, 204, 4.9, 7.4, 20, '#e0d4bd', cabin);
  c.row(22, 60, 2.2, 4.8, 9, '#c3cbb8', store); c.row(150, 200, 2.2, 4.8, 12, '#e0d4bd', cabin); c.row(150, 192, -0.6, 2.1, 9, '#c3cbb8', store);
  // machinery: four gas turbines in two rooms, with gears and shafts, and diesel generators
  const Y0 = -6.6, Y1 = 4.8; for (const [a, b] of [[60, 84], [84, 102], [102, 128], [128, 150]]) eng(c, a, b, Y0, Y1, 11);
  gear(k, 62, -3.2, 6.7, 5.4, 2.3); turbine(k, 69, -2.8, 4.6, 9, 1.5); turbine(k, 69, -2.8, 8.7, 9, 1.5); gear(k, 104, -3.2, 6.7, 5.4, 2.3); turbine(k, 111, -2.8, 4.6, 9, 1.5, '#8d7fc2'); turbine(k, 111, -2.8, 8.7, 9, 1.5, '#8d7fc2');
  for (const x of [74, 116]) for (const z of [4.6, 8.7]) k.pipe([[x + 3.5, -1.4, z], [x + 3.5, 2.8, z], [x + 7.5, 4.2, z]], 0.62, '#8d9397', { seg: 16 });
  for (const [x, z] of [[86, 3.2], [86, 7.4], [130, 3.2], [130, 7.4]]) diesel(k, x, Y0 + 0.2, z, 9); for (let i = 0; i < 5; i++) rack(k, 85 + i * 3.2, 87.6 + i * 3.2, 1.2, 3.6, 7, 8.4, '#9aa5aa', 3), rack(k, 129.5 + i * 3.8, 132.4 + i * 3.8, 1.2, 3.6, 7, 8.4, '#9aa5aa', 3); for (const [a, b] of [[84.2, 101.8], [128.2, 149.8]]) k.box(a, b, 0.95, 1.1, 2, 10, '#7d8583', { res: 3 });
  k.cyl([20.8, -5.3, 6.7], [62, -3.9, 6.7], 0.36, 0.36, '#c8ccca', { seg: 16, ...met, res: 8 }); k.cyl([67.4, -4.8, 6.7], [104, -4.6, 6.7], 0.2, 0.2, '#c8ccca', { seg: 12, ...met, res: 8 });
  tanks(c, 60, 150, -8.2, Y0 - 0.12, 15, '#7d5f3c'); tanks(c, 34, 60, -3.4, 2.1, 5, '#7d5f3c'); tanks(c, 150, 190, -4.6, -0.7, 8, '#7d5f3c'); tanks(c, 206, 228, 0.6, 7, 4, '#54707f');
  return [k, { rays: 72, depth: 3, sky: () => 0.55 }];
}

// ---------------------------------------------------------------- Trieste
const DK = { x0: 4, x1: 54, y: 0.6, h: 7.9, w: 7.5 };
function dock(k, both) {
  const { x0, x1, y, h, w } = DK, z0 = both ? -w : 0; k.quad(V(x0, y, w), V(x1, y, w), V(x1, y, z0), V(x0, y, z0), '#48605a', { r: 0.25 }); k.quad(V(x0, h, z0), V(x1, h, z0), V(x1, h, w), V(x0, h, w), '#bcc1bb', { res: 1.6 }); k.box(x0, x1 - 1, y, y + 0.01, both ? -0.12 : 0, 0.12, WHITE, { skip: 'yxXzZ' });
  for (const s of both ? [1, -1] : [1]) {
    const z = s * w; s > 0 ? k.quad(V(x1, y, z), V(x0, y, z), V(x0, h, z), V(x1, h, z), '#d2d6d0') : k.quad(V(x0, y, z), V(x1, y, z), V(x1, h, z), V(x0, h, z), '#d2d6d0'); frames(k, x0 + 0.8, x1 - 0.6, y, h, z, '#bac0b9', 2.5, s);
    for (const q of [y + 0.9, y + 2.2]) k.box(x0, x1, q, q + 0.7, s > 0 ? w - 0.5 : -w, s > 0 ? w : -w + 0.5, '#23282a', { res: 2, r: 0.8 });
    k.box(x0 + 1, x1, 4.1, 4.2, s > 0 ? w - 1.15 : -w, s > 0 ? w : -w + 1.15, '#8b948f', { res: 2 }); for (let x = x0 + 1.5; x < x1; x += 1.8) k.cyl([x, 4.2, s * (w - 1.1)], [x, 5.2, s * (w - 1.1)], 0.02, 0.02, YEL, { seg: 6 }); for (const q of [4.7, 5.2]) k.pipe([[x0 + 1.5, q, s * (w - 1.1)], [x1 - 0.8, q, s * (w - 1.1)]], 0.022, YEL, { res: 6, seg: 6 });
    for (let i = 0; i < 6; i++) { const x = x0 + 5 + i * 8; k.at(x, 3.2, s * (w - 0.5), Math.PI / 2, () => k.tor(0.34, 0.06, RED, { seg: 16 })); lampStrip(k, x + 3, 4.08, s * (w - 0.6), 1.4, 0.18, 'x', 1.6); }
    // rail for the 5 t hoists that run on into the garage
    k.box(x0 + 2, x1, h - 0.75, h - 0.45, s * 3.6 - 0.12, s * 3.6 + 0.12, YEL, { res: 2 }); k.box(30 + s * 5, 31.4 + s * 5, h - 1.35, h - 0.75, s * 3.6 - 0.4, s * 3.6 + 0.4, '#c9782a', { b: 0.05 }); k.cyl([30.7 + s * 5, h - 2.6, s * 3.6], [30.7 + s * 5, h - 1.35, s * 3.6], 0.03, 0.03, DARK, { seg: 6 });
  }
  for (let x = x0 + 2; x < x1; x += 2.5) k.box(x - 0.08, x + 0.08, h - 0.45, h, z0, w, '#a9afa9', { skip: 'Y', res: 3 }); for (let x = x0 + 5; x < x1; x += 7) for (const z of both ? [-5.4, 0, 5.4] : [1.2, 5.4]) lampStrip(k, x, h - 0.48, z, 2.2, 0.4, 'x', 4);
  // ramp up to the garage
  k.quad(V(x1 - 5, y + 0.02, 3.4), V(x1, y + 0.8, 3.4), V(x1, y + 0.8, both ? -3.4 : 0), V(x1 - 5, y + 0.02, both ? -3.4 : 0), '#5b6468'); if (both) k.quad(V(x1, y, w), V(x1, y, -w), V(x1, y + 0.8, -w), V(x1, y + 0.8, w), '#c5cac4');
  craft(k, 16.6, y + 0.05, both ? -3.8 : 3.8); if (both) craft(k, 16.6, y + 0.05, 3.8), craft(k, 36, y + 0.05, 0); else craft(k, 37, y + 0.05, 3.8);
  if (both) truck(k, 14.6, y + 1.09, -3.8, Math.PI, 'truck'), truck(k, 14.6, y + 1.09, 3.8, Math.PI, 'griffon'), truck(k, 34, y + 1.09, 0, Math.PI, 'griffon');
}
const GAR = { x0: 54, x1: 109, y: 1.4, h: 7.9, w: 9 };
function garage(k, both) { hall(k, both, { ...GAR, floor: '#4f5a58', lanes: 0 }); let i = 0; for (let x = GAR.x0 + 7; x < GAR.x1 - 4; x += 8.8) for (const z of both ? [-7, -3.5, 3.5, 7] : [2.1, 5, 7.6].slice(0, 2 + (i % 2))) truck(k, x + (i % 2) * 0.5, GAR.y, z, Math.PI, i++ % 3 ? 'truck' : 'griffon'); }
const trieste_dock = () => { const k = new Kit({ res: 0.95 }); dock(k, 1);
  // the garage behind it, seen through the wide opening
  hall(k, 1, { ...GAR, floor: '#4f5a58', lanes: 0 }); let i = 0; for (let x = 66; x < 104; x += 9) for (const z of [-6.4, 6.4]) truck(k, x, GAR.y, z, Math.PI, i++ % 3 ? 'truck' : 'griffon');
  return [k, { rays: 84, depth: 4, sky: () => 0.1 }]; };
async function trieste_cut() {
  const k = new Kit({ res: 1.5 }), c = new Cut(k, await I.hull('trieste', /^Hull_mesh/)), H = { x0: 28, x1: 135.8, y: 8.2, h: 17.4, w: 10.5, gaps: [[65.2, 79.6, 1]] };
  hall(k, 0, H); curtain(k, 58, H.h, H.w, 0); curtain(k, 98, H.h, H.w, 0); gearAlong(k, 28, 135, H.y, H.w, 0, (x) => x > 62 && x < 82); c.edge(28, 135.8, 8.0, 8.2); c.edge(28, 135.8, 17.4, 17.65); for (const x of [28, 135.8]) c.edge(x - 0.08, x + 0.08, 8.2, 17.5);
  dock(k, 0); garage(k, 0); c.edge(4, 109, 7.9, 8.05); c.edge(4, 54, 0.4, 0.6); c.edge(54, 109, 1.25, 1.4); c.edge(53.9, 54.1, 0.6, 1.4); c.edge(108.9, 109.1, 1.4, 7.9);
  c.deck = 17; c.row(12, 62, 17.75, 20.2, 11, '#c9b9a0', shop); c.row(62, 118, 17.75, 20.2, 14, '#e0d4bd', cabin); c.row(118, 160, 17.75, 20.2, 8, '#aebfd2', ops); c.row(160, 200, 17.75, 20.2, 10, '#e0d4bd', cabin); c.deck = 0;
  c.row(10, 28, 8.2, 11.2, 4, '#d6c69e', shop); c.row(10, 28, 11.3, 14.3, 4, '#d0cdb8', shop); c.row(10, 28, 14.4, 17.6, 4, '#d0cdb8', store);
  // forward of the hangar: command centre, hospital, crew and troops
  c.row(136, 168, 14.7, 17.6, 6, '#aebfd2', ops); c.row(168, 208, 14.7, 17.6, 11, '#e0d4bd', cabin); c.row(136, 160, 11.6, 14.6, 5, '#d6ebea', ward); c.row(160, 172, 11.6, 14.6, 2, '#bfe0de', theatre); c.row(172, 208, 11.6, 14.6, 10, '#e0d4bd', cabin); c.row(136, 170, 8.2, 11.5, 6, '#ead9ae', mess); c.row(170, 202, 8.2, 11.5, 9, '#e0d4bd', cabin);
  c.row(109, 130, 5.0, 7.9, 4, '#d3dadb', galley); c.row(130, 200, 5.0, 7.9, 19, '#e0d4bd', cabin); c.row(109, 150, 2.0, 4.9, 8, '#c3cbb8', store); c.row(150, 196, 2.0, 4.9, 12, '#e0d4bd', cabin); c.row(146, 190, -1.0, 1.9, 10, '#c3cbb8', store);
  { const z = c.bay(208, 226, 14.4, 19.4, '#b3bfc1', { d: 5 }); if (z) { c.frame(208, 226, 14.4, 19.4); for (const x of [213, 219]) k.cyl([x, 14.4, 1.6], [x, 15.8, 1.6], 0.8, 0.65, '#4d5a5e', { seg: 20 }); } }
  // machinery: two shafts, each with a gas turbine, a diesel engine and an electric motor
  const Y0 = -7, Y1 = 1.2; for (const [a, b] of [[56, 80], [80, 100], [100, 122], [122, 146]]) eng(c, a, b, Y0, Math.min(Y1, a < 100 ? 1.2 : 1.9), 13);
  gear(k, 58, -4.2, 8.4, 5, 2.1); turbine(k, 65, -3.8, 10.2, 9.5, 1.5); diesel(k, 65, Y0 + 0.1, 5.6, 11); k.cyl([57, -4.2, 11.4], [60, -4.2, 11.4], 0.9, 0.9, '#4d7ea3', { seg: 22 }); for (const z of [3.4, 7.8]) diesel(k, 83, Y0 + 0.1, z, 10); for (const z of [3.4, 7.8]) diesel(k, 103, Y0 + 0.1, z, 10); turbine(k, 125, -3.8, 5, 9.5, 1.5, '#8d7fc2'); gear(k, 136.5, -4.2, 5, 5, 2.1); for (let i = 0; i < 6; i++) rack(k, 81 + i * 3, 83.4 + i * 3, -2.6, 0.2, 10, 11.4, '#9aa5aa', 3);
  k.pipe([[73, -2.4, 10.2], [73, 0.6, 10.2]], 0.7, '#8d9397', { seg: 16 }); k.cyl([17.4, -5.6, 8.4], [58, -4.4, 8.4], 0.36, 0.36, '#c8ccca', { seg: 16, ...met, res: 8 });
  tanks(c, 14, 56, -4.6, 0.3, 9, '#54707f', 7.4); tanks(c, 56, 146, -8.6, Y0 - 0.12, 15, '#7d5f3c'); tanks(c, 146, 188, -5, -1.1, 8, '#7d5f3c'); tanks(c, 196, 216, 0.4, 7.9, 4, '#54707f');
  return [k, { rays: 66, depth: 3, sky: () => 0.55 }];
}

// ---------------------------------------------------------------- Todaro. Modelled towards +z and mirrored: the port half stays
async function todaro_cut() {
  const k = new Kit({ res: 0.6, flip: -1 }), c = new Cut(k, await I.hull('todaro', /^Hull_mesh/)), CY = -2.35, R = 3.05, r = 2.35;
  const N = 18, P = (x, i, q) => { const w = -Math.PI / 2 + (i / N) * Math.PI; return V(x, CY + Math.sin(w) * q, Math.cos(w) * q); }, zAt = (y, q) => Math.sqrt(Math.max(0, q * q - (y - CY) ** 2));
  const zones = [[8.5, 12.5, '#8f87b8', 1.7, r], [12.5, 18.5, '#9fb4c2', r, r], [18.5, 25.5, '#c9d7a8', r, r], [25.5, 27.5, '#a9b3c4', r, R], [27.5, 36.5, '#b9d0b0', R, R], [36.5, 43.5, '#e3c9a4', R, R], [43.5, 50, '#c2cfc4', R, 2.75]];
  for (const [a, b, col, r0, r1] of zones) {
    for (let i = 0; i < N; i++) k.quad(P(b, i, r1), P(a, i, r0), P(a, i + 1, r0), P(b, i + 1, r1), col, { sm: 1, res: 1 });
    for (let x = a + 0.5; x < b - 0.2; x += 0.75) { const q = r0 + ((x - a) / (b - a)) * (r1 - r0); for (let i = 0; i < N; i++) { const p = P(x, i, q - 0.02), t = P(x, i + 1, q - 0.02), p2 = P(x, i, q - 0.13), t2 = P(x, i + 1, q - 0.13); k.quad(p, t, t2, p2, '#d5d9d6', { res: 3 }); k.quad(p2, t2, t, p, '#d5d9d6', { res: 3 }); } }
    for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const xa = a + (i * (b - a)) / 6, xb = a + ((i + 1) * (b - a)) / 6, q = r0 + ((i + 0.5) / 6) * (r1 - r0); k.box(xa, xb, s > 0 ? CY + q - 0.04 : CY - q - 0.05, s > 0 ? CY + q + 0.05 : CY - q + 0.04, -0.03, 0.02, CUT, { skip: 'Z', res: 2 }); }
  }
  const bul = (x, q) => { for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const o = V(x + s * 0.09, CY, 0), a = P(x + s * 0.09, i, q), b = P(x + s * 0.09, i + 1, q); s > 0 ? k.tri(o, b, a, '#9fc3d6') : k.tri(o, a, b, '#9fc3d6'); } k.box(x - 0.09, x + 0.09, CY - q, CY + q, -0.03, 0.02, CUT, { skip: 'Z', res: 2 }); };
  for (const [x, q] of [[8.5, 1.7], [18.5, r], [27.5, R], [43.5, R], [50, 2.75]]) bul(x, q);
  const deck = (x0, x1, y, q) => { k.box(x0 + 0.1, x1 - 0.1, y - 0.08, y, 0, zAt(y, q) - 0.03, '#8b9490', { res: 1 }); c.edge(x0 + 0.1, x1 - 0.1, y - 0.08, y); }, light = (x0, x1, y, z = 1.2, e = 1.2) => { for (let x = x0 + 0.9; x < x1 - 0.4; x += 1.9) lampStrip(k, x, y, z, 0.8, 0.18, 'x', e); }, wall = (x, y0, y1, q) => { k.box(x - 0.025, x + 0.025, y0, y1, 0, Math.min(zAt(y0, q), zAt(y1, q)) - 0.05, '#e6e2d6'); c.edge(x - 0.025, x + 0.025, y0, y1); };
  // stern: electric motor on the shaft, then switchboards and the diesel
  k.cyl([1.6, -2.2, 0.05], [9.4, CY, 0.05], 0.16, 0.16, '#c8ccca', { seg: 16, ...met }); k.cyl([9.3, CY, 0.7], [11.7, CY, 0.7], 1.35, 1.35, '#6a5bab', { seg: 28, r: 0.4 }); for (const x of [9.5, 10.2, 10.9, 11.5]) k.cyl([x, CY, 0.7], [x + 0.1, CY, 0.7], 1.42, 1.42, '#51458a', { seg: 28 }); light(8.6, 12.4, CY + 1.75, 0.6, 1.3);
  k.box(12.6, 18.4, -4.0, -3.92, 0, zAt(-4, r) - 0.04, '#8b9490'); diesel(k, 13, -3.9, 1.05, 4.9, '#5f8f6d'); for (let i = 0; i < 3; i++) rack(k, 12.8 + i * 1.8, 14.3 + i * 1.8, -1.55, -0.5, 1.2, 1.7, '#b8b5a8', 2); light(12.6, 18.4, -0.25, 0.7, 1.5);
  // fuel cells between hull frames, oxygen tanks, hydrogen cylinders outside the pressure hull
  deck(18.5, 25.5, -2.5, r); for (let i = 0; i < 9; i++) { const x = 18.95 + i * 0.7; k.box(x, x + 0.56, -4.15, -2.95, 0.35, 1.15, i === 8 ? '#7fa9bd' : '#3f7fa8', { b: 0.03 }); k.box(x + 0.08, x + 0.48, -4.0, -3.2, 0.33, 0.35, '#dfe7ea'); } k.pipe([[18.8, -2.75, 0.7], [25.2, -2.75, 0.7]], 0.05, '#d8dcd9'); k.pipe([[18.8, -2.7, 0.95], [25.2, -2.7, 0.95]], 0.05, '#c9782a');
  for (let i = 0; i < 4; i++) rack(k, 18.9 + i * 1.65, 20.3 + i * 1.65, -2.5, -0.75, 1.1, 1.75, ['#9aa5aa', '#a39a86'][i % 2], 2); light(18.5, 25.5, -0.25, 0.7, 1.3); light(18.5, 25.5, -2.62, 0.25, 0.8);
  for (const [y, z] of [[0.5, 0.75], [0.5, 1.65]]) k.tank([19.2, y, z], [25.6, y, z], 0.42, '#dfe6e8', { seg: 20, r: 0.3 }); for (const [y, z] of [[-5.15, 0.45], [-5.05, 1.1], [-4.75, 1.72]]) for (let i = 0; i < 3; i++) k.tank([12.8 + i * 4.3, y, z], [16.7 + i * 4.3, y, z], 0.27, '#c9782a', { seg: 14 });
  // two decks: control room below the sail, batteries at the bottom
  deck(27.5, 43.5, -1.75, R); deck(27.5, 43.5, -4.0, R); k.box(29.9, 31.4, 0.35, 0.62, 0.1, 0.9, '#6d7882', { b: 0.03 }); k.cyl([33.2, -1.3, 0.45], [33.2, 2.6, 0.45], 0.13, 0.13, '#c8ccca', { seg: 16, ...met }); k.box(32.9, 33.5, -1.0, -0.4, 0.2, 0.7, '#39434a', { b: 0.05 });
  k.at(0, -1.75, 0, 0, () => { for (let i = 0; i < 4; i++) { const x = 29.3 + i * 1.35; k.at(x, 0, 2.05, -Math.PI / 2, () => { k.box(0.05, 0.45, 0, 0.72, -0.55, 0.55, '#5f8a55', { b: 0.02 }); screen(k, 0.24, 0.98, 0, 0.82, 0.4, [4, 10, 1, 12][i], 0, -0.15); screen(k, 0.32, 1.4, 0, 0.82, 0.32, [0, 4, 14, 3][i], 0, -0.3); }); seat(k, x, 1.25, -Math.PI / 2, '#1a2540', { h: 0.46, hi: 0.5 }); } for (let i = 0; i < 2; i++) { k.at(35.4, 0, 0.7 + i * 1.1, 0, () => { k.box(0.1, 0.5, 0, 0.75, -0.45, 0.45, '#5f8a55', { b: 0.02 }); screen(k, 0.3, 1, 0, 0.7, 0.4, 5 + i, 0, -0.15); }); seat(k, 34.8, 0.7 + i * 1.1, 0, BLK, { h: 0.46 }); } });
  wall(36.5, -1.75, 0.5, R); for (const x of [39.4, 41.5]) wall(x, -1.75, 0.5, R); k.at(36.6, -1.75, 0, 0, () => mess(k, 2.7, 2)); k.at(39.45, -1.75, 0, 0, () => galley(k, 2, 2)); k.at(41.55, -1.75, 0, 0, () => cabin(k, 1.9, 2.6, 1));
  for (let i = 0; i < 4; i++) rack(k, 27.9 + i * 2.1, 29.7 + i * 2.1, -4.0, -2.05, 1.6, 2.4, ['#8f7f9c', '#a9a3b2'][i % 2], 3); for (let i = 0; i < 3; i++) { wall(36.5 + i * 2.33, -4.0, -1.85, R); k.at(36.55 + i * 2.33, -4.0, 0, 0, () => cabin(k, 2.2, 2.6, i)); }
  for (let i = 0; i < 17; i++) { const x = 27.8 + i * 0.91; k.box(x, x + 0.75, -5.0, -4.2, 0.12, 1.25, '#59616f', { b: 0.03 }); k.box(x + 0.08, x + 0.67, -4.2, -4.16, 0.2, 1.15, '#b08a3c'); } light(27.7, 36.4, 0.42, 1.2); light(36.6, 43.4, 0.42, 1.1); light(27.7, 43.4, -1.87, 0.9, 1.1);
  // bow: torpedo room with racks and tubes, and the sonar
  deck(43.5, 50, -4.0, 2.75); for (const y of [-3.45, -2.75, -2.05]) for (const z of [0.55, 1.25]) { k.cyl([43.9, y, z], [48.9, y, z], 0.255, 0.255, z < 1 ? '#23282b' : '#3e6f55', { seg: 16, r: 0.4 }); k.cyl([48.9, y, z], [49.2, y, z], 0.255, 0.12, '#b03a2e', { seg: 16 }); } for (const x of [44.6, 46.4, 48.2]) k.box(x - 0.07, x + 0.07, -4.0, -1.7, 0.9 - 0.06, 0.9 + 0.06, '#c9cdc9');
  for (const [y, z] of [[-1.55, 0.6], [-2.35, 0.6], [-3.15, 0.6]]) k.cyl([49.4, y, z], [54.2, y * 0.96 - 0.05, z * 0.9], 0.32, 0.32, '#a9b1b5', { seg: 18, ...met }); light(43.6, 49.9, 0.1, 0.8, 1.2);
  k.cyl([53.1, -4.9, 0.05], [53.1, -4.0, 0.05], 1.0, 1.0, '#3f6d8c', { seg: 26, r: 0.4 });
  return [k, { rays: 90, depth: 3, sky: () => 0.5 }];
}
await I.run({ cavour_cut, cavour_hangar, trieste_cut, trieste_dock, todaro_cut }, process.argv.slice(4));
