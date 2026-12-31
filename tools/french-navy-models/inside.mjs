// The inside of Charles de Gaulle, Mistral and Suffren, for interactives/french-navy/inside/*.glb
// Usage: node inside.mjs <ships folder> <out folder> [cdg_cut cdg_bridge cdg_hangar mistral_cut mistral_bridge mistral_dock suffren_cut suffren_room]
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {io} from './lib.mjs';
import {Kit, bake, save} from './kit.mjs';
const [, , SHIPS, OUT, ...want] = process.argv;

// ---------------------------------------------------------------- furniture. Origin on the floor, front towards +x.
const GREY = '#b9bdb6', DARK = '#1b2024', BLK = '#101316', ORG = '#d9812b', WOOD = '#8a5a34', STEEL = '#8d9699', WHITE = '#e4e6e2', RED = '#b03a2e', YEL = '#e0b52c', CUT = '#e08a35';
const met = { r: 0.32, k: 0.7 };
const seat = (k, x, z, ry, c = BLK, o = {}) => k.at(x, 0, z, ry, () => {
  const h = o.h || 0.5, hi = o.hi || 0.72;
  k.cyl([0, 0, 0], [0, 0.05, 0], 0.27, 0.25, '#3b4044', { seg: 18, ...met }); k.cyl([0, 0.05, 0], [0, h - 0.04, 0], 0.06, 0.06, STEEL, { seg: 10, ...met });
  k.box(-0.27, 0.27, h - 0.04, h + 0.08, -0.26, 0.26, c, { b: 0.045, r: 0.55 });
  k.at(-0.25, h + 0.06, 0, 0, () => { k.box(-0.075, 0.035, 0, hi, -0.24, 0.24, c, { b: 0.045, r: 0.55 }); if (o.tag) k.box(0.03, 0.045, 0.06, 0.12, -0.2, -0.09, ORG); if (o.head) k.box(-0.09, 0.03, hi - 0.02, hi + 0.2, -0.17, 0.17, c, { b: 0.05, r: 0.55 }); }, 0.16);
  for (const s of [-1, 1]) { k.box(-0.24, 0.16, h + 0.23, h + 0.28, s * 0.32 - 0.035, s * 0.32 + 0.035, c, { b: 0.018 }); k.box(-0.2, -0.16, h, h + 0.23, s * 0.32 - 0.015, s * 0.32 + 0.015, STEEL, met); }
  if (o.foot) k.box(0.2, 0.42, 0.14, 0.17, -0.2, 0.2, STEEL, met);
});
const desk = (k, w, c, parts, o = {}) => { // sloping console as wide as w, worked from -x. parts: [z, width, tile, screen?]
  const H = o.h || 1.2, b = o.lip ?? 0.22;
  k.ext([[-b, 0.7], [0.02, 0.55], [0.08, 0.1], [0.78, 0.1], [0.78, H], [0.6, H + 0.02], [0.24, 0.84], [-b, 0.77]], -w / 2, w / 2, c, { r: 0.5, res: 0.3 });
  k.box(0.12, 0.76, 0, 0.1, -w / 2 + 0.04, w / 2 - 0.04, BLK);
  const n = Math.round(w / 0.62); for (let i = 1; i < n; i++) { const z = -w / 2 + (i * w) / n; k.box(0.779, 0.783, 0.12, H - 0.03, z - 0.004, z + 0.004, DARK); }
  const ang = Math.atan2(H + 0.02 - 0.84, 0.36), len = Math.hypot(0.36, H - 0.82);
  k.at(0.24, 0.84, 0, 0, () => { for (const [z, pw, tile, s, up = 0.05, hh] of parts) { const y0 = up, y1 = up + (hh || Math.min(len - up - 0.04, pw * 0.75)); k.box(y0 - 0.018, y1 + 0.018, 0.001, 0.014, z - pw / 2 - 0.018, z + pw / 2 + 0.018, s ? BLK : '#cfd2cc', { r: 0.4 }); const V = (x, zz) => new T.Vector3(x, 0.016, zz); k.quad(V(y0, z - pw / 2), V(y0, z + pw / 2), V(y1, z + pw / 2), V(y1, z - pw / 2), '#ffffff', { m: s ? 'S' : 'B', tile }); } }, ang);
  k.at(-b, 0.772, 0, 0, () => { const L = 0.24 + b, V = (x, zz) => new T.Vector3(x, 0.004, zz); const m = Math.max(1, Math.round(w / 0.75)); for (let i = 0; i < m; i++) { const z = -w / 2 + ((i + 0.5) * w) / m; k.quad(V(0.05, z - 0.3), V(0.05, z + 0.3), V(L - 0.03, z + 0.3), V(L - 0.03, z - 0.3), '#fff', { m: 'B', tile: 7 + (i % 2) }); } }, Math.atan2(0.07, 0.24 + b));
};
const screen = (k, x, y, z, w, h, tile, ry = 0, tilt = 0, c = BLK) => k.at(x, y, z, ry, () => { k.box(0, 0.06, -h / 2 - 0.025, h / 2 + 0.025, -w / 2 - 0.025, w / 2 + 0.025, c, { b: 0.012, r: 0.4 }); const V = (a, b) => new T.Vector3(-0.002, a, b); k.quad(V(-h / 2, -w / 2), V(-h / 2, w / 2), V(h / 2, w / 2), V(h / 2, -w / 2), '#fff', { m: 'S', tile }); }, tilt);
const lampStrip = (k, x, y, z, l, w = 0.16, ax = 'x', e = 1) => { const a = ax === 'x' ? [l / 2, w / 2] : [w / 2, l / 2]; k.box(x - a[0] - 0.03, x + a[0] + 0.03, y - 0.012, y + 0.02, z - a[1] - 0.03, z + a[1] + 0.03, WHITE, { skip: 'Y' }); const V = (i, j) => new T.Vector3(x + i * a[0], y - 0.014, z + j * a[1]); k.quad(V(-1, -1), V(1, -1), V(1, 1), V(-1, 1), '#fff6e4', { m: 'L', e }); };
const handset = (k, x, y, z) => { k.box(x - 0.05, x + 0.05, y, y + 0.05, z - 0.1, z + 0.1, BLK, { b: 0.02 }); k.box(x - 0.025, x + 0.025, y + 0.05, y + 0.09, z - 0.11, z + 0.11, DARK, { b: 0.02 }); };
const drawers = (k, x, z, w, d, h, c, tile, top = '#d9dcd6') => { // chart table
  k.box(x - d / 2, x + d / 2, 0.08, h, z - w / 2, z + w / 2, c, { b: 0.015, res: 0.3 }); k.box(x - d / 2 + 0.05, x + d / 2 - 0.05, 0, 0.08, z - w / 2 + 0.05, z + w / 2 - 0.05, BLK);
  for (let i = 0; i < 5; i++) { const y = 0.14 + (i * (h - 0.2)) / 5; for (const s of [-1, 1]) { const X = x + (s * d) / 2; k.box(Math.min(X, X + s * 0.015), Math.max(X, X + s * 0.015), y, y + (h - 0.2) / 5 - 0.03, z - w / 2 + 0.05, z + w / 2 - 0.05, c, { b: 0.006 }); k.box(X + s * 0.015 - 0.012, X + s * 0.015 + 0.012, y + 0.05, y + 0.07, z - 0.12, z + 0.12, STEEL, met); } }
  k.box(x - d / 2 - 0.03, x + d / 2 + 0.03, h, h + 0.04, z - w / 2 - 0.03, z + w / 2 + 0.03, top, { b: 0.012 }); const V = (i, j) => new T.Vector3(x + (i * (d - 0.16)) / 2, h + 0.046, z + (j * (w - 0.2)) / 2); k.quad(V(-1, -1), V(-1, 1), V(1, 1), V(1, -1), '#fff', { m: tile > 15 ? 'P' : 'B', tile });
};
const wheel = (k, x, y, z, R = 0.2) => k.at(x, y, z, 0, () => { k.tor(R, 0.016, WOOD, { r: 0.35 }); for (let i = 0; i < 6; i++) { const w = (i / 6) * Math.PI * 2; k.cyl([0, 0, 0], [0, Math.cos(w) * (R + 0.05), Math.sin(w) * (R + 0.05)], 0.011, 0.013, WOOD, { seg: 7, r: 0.35 }); } k.cyl([-0.03, 0, 0], [0.12, 0, 0], 0.035, 0.03, '#b08a45', { ...met }); }, 0.25);
const door = (k, x, z, ry, c, y = 0) => k.at(x, y, z, ry, () => { k.box(-0.03, 0.05, 0.12, 2.0, -0.4, 0.4, c, { b: 0.03 }); k.box(-0.05, 0.02, 0.05, 2.08, -0.47, 0.47, STEEL, { b: 0.02 }); for (const y1 of [0.5, 1.05, 1.6]) k.box(0.05, 0.075, y1, y1 + 0.03, -0.38, -0.2, STEEL, met); k.tor(0.09, 0.012, STEEL, { seg: 14, ...met }); });
const locker = (k, x, z, w, d, h, c, ry = 0) => k.at(x, 0, z, ry, () => { k.box(-d / 2, d / 2, 0, h, -w / 2, w / 2, c, { b: 0.01 }); const n = Math.max(1, Math.round(w / 0.45)); for (let i = 0; i < n; i++) k.box(-d / 2 - 0.008, -d / 2, 0.06, h - 0.05, -w / 2 + (i * w) / n + 0.015, -w / 2 + ((i + 1) * w) / n - 0.015, c, { b: 0.004 }); });
const rack = (k, x0, x1, y0, y1, z0, z1, c, n = 2) => { k.box(x0, x1, y0, y1, z0, z1, c, { b: 0.03 }); for (let i = 0; i < n; i++) { const a = x0 + 0.05 + (i * (x1 - x0 - 0.1)) / n, b = a + (x1 - x0 - 0.1) / n - 0.04; k.box(a, b, y0 + 0.08, y0 + (y1 - y0) * 0.62, z0 - 0.015, z0, c, { b: 0.008 }); k.box(a, b, y0 + (y1 - y0) * 0.68, y1 - 0.08, z0 - 0.012, z0, '#22282c'); for (let j = 0; j < 3; j++) k.box(a + 0.06 + j * 0.1, a + 0.1 + j * 0.1, y1 - 0.2, y1 - 0.16, z0 - 0.016, z0 - 0.012, ['#59c26a', '#e0b52c', '#59c26a'][j]); k.box(b - 0.07, b - 0.04, y0 + (y1 - y0) * 0.3, y0 + (y1 - y0) * 0.45, z0 - 0.04, z0 - 0.015, STEEL, met); } };
const roof = (k, x0, x1, z0, z1, y, c, step, ax, o = {}) => { for (let a = ax === 'x' ? x0 : z0; a < (ax === 'x' ? x1 : z1) - 0.01; a += step) ax === 'x' ? k.box(a + 0.01, a + step - 0.01, y, y + 0.03, z0, z1, c, { skip: 'YxXzZ', res: 0.6, ...o }) : k.box(x0, x1, y, y + 0.03, a + 0.01, a + step - 0.01, c, { skip: 'YxXzZ', res: 0.6, ...o }); };
const ext = (pts, t = 0) => pts; const along = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const panes = (L, n, gap = 0.16, a = 0.12) => Array.from({ length: n }, (_, i) => [a + (i * (L - 2 * a)) / n + gap / 2, a + ((i + 1) * (L - 2 * a)) / n - gap / 2]);

// ---------------------------------------------------------------- bridges
function cdg_bridge() {
  const k = new Kit({ res: 0.34 }), F = 26.86, C = 29.5, G = '#24433b', FL = '#2b3335';
  const P = [[168.6, 10.62], [178.35, 10.62], [182.35, 12.95], [182.35, 23.15], [179.35, 25.25], [168.6, 25.25]];
  k.flat(P, F, 1, FL, { r: 0.28 }); k.flat(P, C + 0.09, -1, '#8a948e');
  const wy = [28.02, 29.26], w = (i, n, o = {}) => { const a = P[i], b = P[(i + 1) % 6], L = along(a, b); k.wall(a, b, F, C + 0.09, G, { wins: n ? panes(L, n, o.gap) : [], wy, frame: '#1e3a33', side: -1, r: 0.5, ...o }); };
  w(0, 8, { gap: 0.2 }); w(1, 4, { gap: 0.18 }); w(2, 11, { gap: 0.17 }); w(3, 3, { gap: 0.18 }); w(4, 0); w(5, 0);
  roof(k, 168.6, 182.35, 10.62, 25.25, C, '#aeb6ae', 0.3, 'z');
  for (const x of [170.6, 173.6, 176.6, 179.6]) for (const z of [12.6, 15.3, 18, 20.7, 23.4]) if (x < 179 || z < 24) lampStrip(k, x, C - 0.005, z, 1.15, 0.17, 'x', 1.5);
  k.at(0, F, 0, 0, () => {
    for (const z of [14.9, 20.9]) { k.cyl([176.2, 0, z], [176.2, C - F, z], 0.085, 0.085, G, { seg: 16, r: 0.4 }); k.cyl([176.2, C - F - 0.34, z], [176.2, C - F, z], 0.085, 0.4, G, { seg: 4 }); k.cyl([176.2, 0, z], [176.2, 0.03, z], 0.16, 0.16, G, { seg: 16 }); }
    // main ship control desk and the three seats behind it
    k.at(178.1, 0, 17.9, 0, () => { desk(k, 3.3, GREY, [[-1.38, 0.34, 5, 1], [-1.0, 0.3, 8], [-0.6, 0.38, 9], [-0.14, 0.4, 6, 1], [0.34, 0.34, 10, 1], [0.76, 0.38, 9], [1.2, 0.42, 1, 1]]); handset(k, 0.7, 1.21, 1.35); handset(k, 0.7, 1.21, -1.2); for (const z of [-0.5, 0.1]) { k.cyl([-0.02, 0.79, z], [-0.02, 0.9, z], 0.012, 0.012, STEEL, met); k.box(-0.04, 0, 0.9, 0.95, z - 0.02, z + 0.02, BLK, { b: 0.012 }); } });
    for (const z of [16.8, 17.9, 19]) seat(k, 177.25, z, 0, BLK, { tag: 1 });
    // watch officers' radar desks to port and starboard
    k.at(178.4, 0, 13.9, 0.32, () => desk(k, 1.7, GREY, [[-0.42, 0.52, 0, 1, 0.03, 0.4], [0.4, 0.56, 1, 1, 0.03, 0.4]], { h: 1.28 })); seat(k, 177.5, 14.1, 0.32, BLK, { tag: 1 });
    k.at(178.4, 0, 21.9, -0.3, () => desk(k, 1.7, GREY, [[-0.4, 0.56, 0, 1, 0.03, 0.4], [0.42, 0.5, 11, 1, 0.03, 0.4]], { h: 1.28 })); seat(k, 177.5, 21.7, -0.3, BLK, { tag: 1 });
    // cabinets and displays along the front windows
    for (let i = 0; i < 7; i++) { const z = 14 + i * 1.32; k.box(181.5, 182.2, 0.08, 1.02, z - 0.6, z + 0.6, i % 3 === 1 ? '#a79c86' : GREY, { b: 0.015 }); k.box(181.55, 182.2, 0, 0.08, z - 0.58, z + 0.58, BLK); if (i % 2 === 0) screen(k, 181.75, 1.27, z - 0.2, 0.5, 0.34, [0, 5, 1, 11][i / 2], 0, 0.18, GREY); else handset(k, 181.8, 1.02, z); if (i % 2) k.at(181.78, 1.02, z + 0.35, 0, () => { k.cyl([0, 0, 0], [0, 0.28, 0], 0.1, 0.12, '#2a3034', { seg: 16 }); k.cyl([0, 0.28, 0], [0, 0.33, 0], 0.13, 0.13, '#b08a45', { seg: 16, ...met }); }); }
    seat(k, 180.4, 23.1, 0, '#3a2a20', { h: 0.85, foot: 1, head: 1 }); seat(k, 180.4, 13.2, 0, BLK, { h: 0.85, foot: 1, head: 1 }); // captain's chair to starboard
    // displays above the windows
    for (let i = 0; i < 8; i++) screen(k, 182.0, 2.5, 13.9 + i * 1.17, 0.36, 0.15, [8, 5, 13, 8, 5, 13, 8, 5][i], 0, 0.3, G);
    // chart tables, navigation corner and lockers
    drawers(k, 173.4, 14.2, 1.5, 0.95, 0.92, WOOD, 2, '#a9764a'); drawers(k, 173.4, 17.6, 1.9, 1.05, 0.92, GREY, 2);
    k.at(171.1, 0, 21.8, Math.PI, () => desk(k, 2.4, GREY, [[-0.75, 0.5, 12, 1], [0, 0.6, 3, 1], [0.8, 0.46, 13, 1]])); seat(k, 172, 21.8, Math.PI, BLK, { tag: 1 });
    locker(k, 168.95, 12.2, 2.4, 0.5, 1.9, '#33524a', Math.PI); locker(k, 168.95, 18.4, 1.8, 0.45, 1.2, WOOD, Math.PI); door(k, 168.62, 15.3, 0, '#c9cdc6'); door(k, 168.62, 23.9, 0, '#c9cdc6');
    for (const [z, h] of [[16.4, 0.9], [16.9, 0.6]]) k.box(168.62, 168.66, 1.1, 1.1 + h * 0.8, z - 0.25, z + 0.25, WHITE);
    for (let i = 0; i < 3; i++) k.cyl([169.4 + i * 0.32, 0, 24.95], [169.4 + i * 0.32, 0.5, 24.95], 0.075, 0.075, RED, { seg: 12, r: 0.35 });
    for (const x of [171, 173, 175, 177]) k.box(x - 0.45, x + 0.45, 0.16, 0.72, 10.68, 10.8, '#2b4d44', { b: 0.03 }); // heaters under the side windows
    k.at(178.9, 2.18, 17.2, 0.4, () => { k.box(-0.3, 0.3, 0, 0.22, -0.42, 0.42, '#20262a', { b: 0.03 }); for (const z of [-0.25, 0, 0.25]) k.cyl([-0.3, 0.11, z], [-0.33, 0.11, z], 0.07, 0.07, '#0c0f12', { seg: 12 }); k.cyl([0, 0.22, 0], [0, 0.45, 0], 0.03, 0.03, STEEL, met); }); // instrument cluster hung from the ceiling
  });
  for (const z of [11.6, 24.6]) k.pipe([[169, C - 0.08, z], [178.5, C - 0.08, z]], 0.045, '#8f9a94');
  return [k, { rays: 128, depth: 5 }];
}

function mistral_bridge() {
  const k = new Kit({ res: 0.32 }), F = 29.05, C = 31.82, BL = '#1c4f9c', FL = '#1a4fa3', WAL = '#dfe2df';
  const P = [[128.4, 6.52], [135.25, 6.52], [138.42, 9.25], [138.42, 13.15], [135.25, 15.82], [128.4, 15.82]];
  k.flat(P, F, 1, FL, { r: 0.16 }); k.flat(P, C + 0.1, -1, '#9aa0a0');
  const w = (i, n, o = {}) => { const a = P[i], b = P[(i + 1) % 6], L = along(a, b); k.wall(a, b, F, C + 0.1, WAL, { wins: n ? panes(L, n, o.gap ?? 0.2, 0.14) : [], wy: [30.2, 31.6], frame: '#1b4a94', side: -1, r: 0.5, ...o }); };
  k.wall(P[0], P[1], F, C + 0.1, WAL, { wins: panes(along(P[0], P[1]), 6, 0.2, 0.14).slice(2), wy: [30.2, 31.6], frame: '#1b4a94', side: -1, r: 0.5 }); w(1, 4); w(2, 4); w(3, 4);
  k.wall(P[4], P[5], F, C + 0.1, WAL, { wins: panes(along(P[4], P[5]), 6, 0.2, 0.14).slice(0, 4), wy: [30.2, 31.6], frame: '#1b4a94', side: -1, r: 0.5 }); w(5, 0);
  for (let x = 128.4; x < 138.4; x += 0.92) for (let z = 6.52; z < 15.8; z += 1.55) k.box(x + 0.008, x + 0.912, C, C + 0.03, z + 0.008, z + 1.542, '#e9ebe8', { skip: 'YxXzZ', res: 0.5, r: 0.35 });
  for (const x of [130.2, 132.6, 135]) for (const z of [8, 11.17, 14.3]) lampStrip(k, x, C - 0.004, z, 1.2, 0.14, 'z', 1.6);
  for (const [x, z] of [[131.4, 9.6], [131.4, 12.8], [133.8, 9.6], [133.8, 12.8], [136.2, 11.2]]) { k.cyl([x, C - 0.02, z], [x, C, z], 0.16, 0.19, WHITE, { seg: 20 }); k.cyl([x, C - 0.024, z], [x, C - 0.02, z], 0.07, 0.07, '#b9bcb8', { seg: 14 }); }
  // wooden rail under the windows
  for (let i = 0; i < 5; i++) { const a = P[i], b = P[i + 1], L = along(a, b), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); k.at((a[0] + b[0]) / 2, F, (a[1] + b[1]) / 2, ry, () => k.box(-L / 2 + 0.05, L / 2 - 0.05, 0.92, 0.99, 0.0, 0.09, WOOD, { b: 0.02, r: 0.35 })); }
  k.at(0, F, 0, 0, () => {
    // front row: two wings of blue consoles with a gap in the middle
    const con = (x, z, w, ry, parts) => k.at(x, 0, z, ry, () => { desk(k, w, BL, parts, { h: 1.16 }); for (let i = 0; i < Math.round(w / 0.62); i++) { const zz = -w / 2 + ((i + 0.5) * w) / Math.round(w / 0.62); for (let j = 0; j < 4; j++) k.box(0.02, 0.085, 0.2 + j * 0.035, 0.212 + j * 0.035, zz - 0.13, zz + 0.13, '#0e2f63'); } });
    con(136.25, 9.55, 2.5, 0.22, [[-0.85, 0.62, 0, 1, 0.02, 0.42], [-0.1, 0.62, 11, 1, 0.02, 0.42], [0.66, 0.62, 1, 1, 0.02, 0.42]]);
    con(136.25, 12.75, 2.5, -0.22, [[-0.66, 0.62, 1, 1, 0.02, 0.42], [0.1, 0.62, 5, 1, 0.02, 0.42], [0.85, 0.62, 0, 1, 0.02, 0.42]]);
    seat(k, 135.35, 9.5, 0.1, '#23272b', { h: 0.58, hi: 0.78, head: 1, foot: 1 }); seat(k, 135.35, 12.8, -0.1, '#23272b', { h: 0.58, hi: 0.78, head: 1, foot: 1 });
    // helmsman's desk with the small wooden wheel
    k.at(133.3, 0, 11.17, 0, () => { desk(k, 1.5, BL, [[-0.45, 0.42, 13, 1, 0.02, 0.28], [0.05, 0.42, 8, 0, 0.02, 0.28], [0.5, 0.36, 6, 1, 0.02, 0.28]], { h: 1.1, lip: 0.3 }); for (let i = 0; i < 5; i++) { k.cyl([0.68, 1.13, -0.56 + i * 0.28], [0.64, 1.2, -0.56 + i * 0.28], 0.085, 0.085, BLK, { seg: 16 }); k.cyl([0.64, 1.2, -0.56 + i * 0.28], [0.637, 1.205, -0.56 + i * 0.28], 0.07, 0.07, '#e9e9e2', { seg: 16 }); } });
    k.box(132.85, 133.2, 0.72, 0.98, 10.98, 11.36, BL, { b: 0.03 }); wheel(k, 132.8, 0.92, 11.17); seat(k, 132.0, 11.17, 0, '#23272b', { h: 0.6, hi: 0.8, head: 1, foot: 1 });
    // chart table with drawers, starboard; radio desk aft, port; flag locker
    drawers(k, 133.6, 14.4, 1.5, 1.05, 0.98, BL, 2, '#23272b'); k.pipe([[133.6, 1.0, 15.1], [133.6, 1.5, 15.1], [133.6, 1.62, 14.7]], 0.012, BLK); k.cyl([133.6, 1.6, 14.7], [133.6, 1.55, 14.66], 0.03, 0.06, BLK, { seg: 10 });
    k.at(130.0, 0, 8.1, Math.PI / 2, () => desk(k, 2.2, BL, [[-0.7, 0.5, 12, 1], [0, 0.56, 3, 1], [0.7, 0.5, 14, 1]])); seat(k, 130, 9.0, Math.PI / 2, '#23272b', { h: 0.55, hi: 0.7 });
    locker(k, 128.7, 11.2, 2.2, 0.5, 2.0, WAL, Math.PI); door(k, 128.42, 13.4, 0, '#d5d8d4'); for (let i = 0; i < 24; i++) k.box(128.95, 129.0, 1.05 + Math.floor(i / 8) * 0.28, 1.27 + Math.floor(i / 8) * 0.28, 14.05 + (i % 8) * 0.2, 14.21 + (i % 8) * 0.2, ['#b03a2e', '#e0b52c', '#1c4f9c', '#e4e6e2'][(i * 7) % 4], { b: 0.01 });
    k.box(128.42, 128.98, 0, 1.95, 13.98, 15.7, WOOD, { skip: 'x', b: 0.01 });
    // captain's chair, port side by the window
    seat(k, 134.4, 7.6, 0.1, '#23272b', { h: 0.92, hi: 0.8, head: 1, foot: 1 });
    // instrument box over the front windows, hanging monitors, handsets
    k.box(137.2, 137.75, 2.36, 2.76, 9.7, 12.7, BL, { b: 0.03 }); for (let i = 0; i < 7; i++) screen(k, 137.18, 2.55, 9.95 + i * 0.42, 0.3, 0.2, [13, 8, 5, 6, 13, 8, 5][i], 0, 0.12);
    for (const z of [8.1, 14.25]) { screen(k, 135.9, 2.32, z, 0.42, 0.28, 9 + 6, z < 11 ? 0.6 : -0.6, 0.2); k.cyl([135.95, 2.45, z], [135.95, 2.77, z], 0.02, 0.02, BLK, { seg: 8 }); }
    for (const z of [10.95, 11.4]) handset(k, 136.6, 1.0, z); k.box(136.35, 136.9, 0, 1.0, 10.75, 11.6, BL, { b: 0.02 });
    for (let i = 0; i < 2; i++) k.cyl([129.4 + i * 0.3, 0, 6.75], [129.4 + i * 0.3, 0.5, 6.75], 0.075, 0.075, RED, { seg: 12, r: 0.35 });
  });
  return [k, { rays: 128, depth: 5 }];
}

function suffren_room() { // the control room, seen from its forward end. Local metres: x -4 (captain) to 4.4 (helm)
  const k = new Kit({ res: 0.3 }), H = 2.16, W = 2.55, BL = '#c9d2dc', FL = '#1d3f86', PALE = '#dfe6ee';
  const sec = [[-W, 0], [-W - 0.28, 0.9], [-W - 0.05, 1.7], [-W + 0.45, H], [W - 0.45, H], [W + 0.05, 1.7], [W + 0.28, 0.9], [W, 0]];
  for (let i = 0; i < 7; i++) { const [a, b] = [sec[i], sec[i + 1]]; const p = (x, q) => new T.Vector3(x, q[1], q[0]); k.quad(p(-4.1, a), p(4.6, a), p(4.6, b), p(-4.1, b), i === 3 ? '#8d97a3' : PALE); }
  k.flat([[-4.1, -W], [4.6, -W], [4.6, W], [-4.1, W]], 0, 1, FL, { r: 0.35 });
  for (const [x, s] of [[-4.1, 1], [4.6, -1]]) { const p = sec.map((q) => new T.Vector3(x, q[1], q[0])), c = new T.Vector3(x, 1, 0); for (let i = 0; i < 8; i++) s > 0 ? k.tri(c, p[i], p[(i + 1) % 8], PALE) : k.tri(c, p[(i + 1) % 8], p[i], PALE); }
  const tiles = [[4, 10], [4, 3], [10, 4], [12, 1], [15, 14]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = -2.55 + i * 1.06; // multifunction console: two large screens above each other, keyboard shelf, equipment above
      k.at(x, 0, s * 2.28, s > 0 ? -Math.PI / 2 : Math.PI / 2, () => {
        k.ext([[-0.02, 0], [0.42, 0], [0.62, 0.9], [0.5, 1.62], [0.42, 1.62], [0.3, 1.2], [0.22, 0.86], [-0.34, 0.76], [-0.34, 0.71], [-0.02, 0.62]], -0.5, 0.5, BL, { r: 0.45, res: 0.4 });
        screen(k, 0.23, 1.02, 0, 0.72, 0.36, tiles[i][s > 0 ? 0 : 1], 0, -0.2); screen(k, 0.33, 1.4, 0, 0.72, 0.34, tiles[(i + 2) % 5][s > 0 ? 1 : 0], 0, -0.28);
        const V = (a, b) => new T.Vector3(a, 0.765 + (a + 0.34) * 0.178, b); k.quad(V(-0.31, -0.42), V(-0.31, 0.2), V(-0.03, 0.2), V(-0.03, -0.42), '#fff', { m: 'B', tile: 7 });
        k.cyl([-0.2, 0.79, 0.34], [-0.2, 0.83, 0.34], 0.05, 0.045, BLK, { seg: 12 });
        k.at(0.2, 1.74, 0, 0, () => { k.box(0, 0.4, -0.06, 0.24, -0.5, 0.5, BL, { b: 0.02 }); const q = (a, b) => new T.Vector3(-0.004, a, b); k.quad(q(-0.04, -0.46), q(-0.04, 0.02), q(0.22, 0.02), q(0.22, -0.46), '#fff', { m: i % 2 ? 'S' : 'B', tile: i % 2 ? 13 : 9 }); k.quad(q(-0.04, 0.06), q(-0.04, 0.46), q(0.22, 0.46), q(0.22, 0.06), '#fff', { m: 'B', tile: 8 }); }, -0.5);
      });
      seat(k, x, s * 1.62, s > 0 ? -Math.PI / 2 : Math.PI / 2, '#1a2540', { h: 0.46, hi: 0.5 });
    }
    // white light line over the consoles
    for (let i = 0; i < 4; i++) { const x = -2.2 + i * 1.35; const V = (a, b) => new T.Vector3(x + a, H - 0.12 + b * 0.05, s * (1.5 + b * 0.12)); s < 0 ? k.quad(V(-0.5, 0), V(0.5, 0), V(0.5, 1), V(-0.5, 1), '#e8f2ff', { m: 'L', e: 0.8 }) : k.quad(V(-0.5, 1), V(0.5, 1), V(0.5, 0), V(-0.5, 0), '#e8f2ff', { m: 'L', e: 0.8 }); }
  }
  // tactical table on a chart chest, the captain's raised seat behind it
  drawers(k, -0.45, 0, 0.95, 1.5, 0.88, '#b4bfca', 99); k.at(-0.45, 0.93, 0, 0, () => { k.box(-0.74, 0.74, 0, 0.09, -0.46, 0.46, '#eef1f4', { b: 0.03 }); const V = (a, b) => new T.Vector3(a, 0.096, b); k.quad(V(-0.66, -0.38), V(-0.66, 0.38), V(0.66, 0.38), V(0.66, -0.38), '#fff', { m: 'S', tile: 2 }); });
  k.box(-3.75, -2.75, 0, 0.26, -0.55, 0.55, '#aab4be', { b: 0.03 }); k.at(0, 0.26, 0, 0, () => seat(k, -3.2, 0, 0, '#16181c', { h: 0.52, hi: 0.72, head: 1 })); screen(k, -2.72, 1.42, 0.62, 0.4, 0.3, 15, Math.PI - 0.5, 0.1); k.pipe([[-3.1, 0.9, 0.42], [-2.7, 1.2, 0.62]], 0.018, STEEL, met);
  door(k, -4.08, 1.55, 0, '#cfd6dd'); door(k, -4.08, -1.55, 0, '#cfd6dd');
  // steering position at the forward end, to port: two seats, two joysticks
  k.at(3.75, 0, -1.2, 0, () => { desk(k, 1.9, BL, [[-0.6, 0.5, 6, 1], [0, 0.5, 13, 1], [0.6, 0.5, 14, 1]], { h: 1.25 }); for (const z of [-0.5, 0.45]) { k.cyl([-0.08, 0.78, z], [-0.1, 0.94, z], 0.022, 0.018, BLK, met); k.cyl([-0.1, 0.94, z], [-0.1, 0.99, z], 0.03, 0.022, BLK, { seg: 10 }); } });
  seat(k, 3.0, -1.7, 0, '#1a2540', { h: 0.46, hi: 0.62, head: 1 }); seat(k, 3.0, -0.72, 0, '#1a2540', { h: 0.46, hi: 0.62, head: 1 }); locker(k, 4.3, 1.4, 1.7, 0.5, 1.9, BL, 0);
  for (const s of [-1, 1]) k.pipe([[2.45, 0, s * 1.05], [2.45, 0.86, s * 1.05], [2.3, 1.0, s * 1.05], [1.8, 1.0, s * 1.05]], 0.022, '#c8cdd2', { r: 0.12, k: 1, seg: 12 });
  // crowded ceiling: ducts, cable trays, pipes, valves
  k.box(-3.9, 4.4, H - 0.26, H - 0.02, -0.34, 0.12, '#7f8a96', { b: 0.03 }); k.box(-3.9, 4.4, H - 0.16, H - 0.02, 0.42, 0.82, '#5d6772', { b: 0.02 }); k.box(-3.9, 4.4, H - 0.12, H - 0.02, -0.98, -0.6, '#96a0aa');
  for (let i = 0; i < 9; i++) { const z = [-1.32, -1.22, -0.52, 0.24, 0.32, 0.92, 1.0, 1.2, 1.32][i]; k.pipe([[-4, H - 0.1 - (i % 3) * 0.035, z], [4.5, H - 0.1 - (i % 3) * 0.035, z]], 0.018 + (i % 3) * 0.009, ['#9aa3ab', '#58826b', '#9aa3ab', '#a77b33', '#6b7f99'][i % 5], { r: 0.3, k: 0.4 }); }
  for (let i = 0; i < 8; i++) { const x = -3.4 + i * 1.02; k.box(x - 0.03, x + 0.03, H - 0.3, H, -1.55, 1.55, '#a9b3bd'); k.box(x + 0.25, x + 0.55, H - 0.3, H - 0.14, 0.5 - (i % 2) * 1.3, 0.75 - (i % 2) * 1.3, '#6d7882', { b: 0.02 }); }
  for (const x of [-1.5, 0.6, 2.7]) lampStrip(k, x, H - 0.28, -0.1, 0.9, 0.2, 'x', 0.9);
  return [k, { rays: 160, depth: 5 }];
}

// ---------------------------------------------------------------- hangar and dock, to stand in
const frames = (k, x0, x1, y0, y1, zb, c, step, s, skip) => { for (let x = x0; x <= x1 + 0.01; x += step) { if (skip?.(x)) continue; k.box(x - 0.09, x + 0.09, y0, y1, s > 0 ? zb - 0.42 : zb, s > 0 ? zb : zb + 0.42, c, { skip: 'y', res: 1.4 }); } };
function hangar(k, both) { // Charles de Gaulle: 138 x 29 x 6.1 m
  const X0 = 50, X1 = 188, Y = 7.75, H = 13.85, W = 14.5, L1 = [52.3, 70.7], L2 = [120.3, 140.7], wl = '#d3d6d0', FLO = '#56635d'; const zb = (x) => ((x > L1[0] - 1 && x < L1[1] + 1) || (x > L2[0] - 1 && x < L2[1] + 1) ? 12.3 : W);
  const z0 = both ? -W : 0;
  k.quad(new T.Vector3(X0, Y, W), new T.Vector3(X1, Y, W), new T.Vector3(X1, Y, z0), new T.Vector3(X0, Y, z0), FLO, { r: 0.3 }); k.quad(new T.Vector3(X0, H, z0), new T.Vector3(X1, H, z0), new T.Vector3(X1, H, W), new T.Vector3(X0, H, W), '#c3c7c2', { res: 2.2 });
  const V = (x, y, z) => new T.Vector3(x, y, z), S = [X0, L1[0], L1[1], L2[0], L2[1], X1];
  for (let i = 0; i < 5; i++) { const open = i === 1 || i === 3, z = open ? 12.3 : W, a = S[i], b = S[i + 1]; if (!open) { k.quad(V(b, Y, z), V(a, Y, z), V(a, H, z), V(b, H, z), wl); frames(k, a + 1.4, b - 0.8, Y, H, z, '#bfc4bd', 3, 1); } else { k.quad(V(b, H - 0.9, z), V(a, H - 0.9, z), V(a, H, z), V(b, H, z), wl); for (const x of [a, b]) k.box(Math.min(x, x === a ? x - 0.25 : x + 0.25), Math.max(x, x === a ? x - 0.25 : x + 0.25), Y, H, z, W, YEL); k.box(a, b, Y + 0.005, Y + 0.02, z - 0.7, z - 0.1, YEL); if (!both) k.quad(V(b, Y, z), V(a, Y, z), V(a, H, z), V(b, H, z), '#b4b9b4'); else for (let j = 0; j < 3; j++) k.box(a + 0.1 + j * 0.9, a + 1 + j * 0.9, Y, H - 0.9, z + 0.1 + j * 0.12, z + 0.2 + j * 0.12, '#c8ccc6'); } }
  if (both) { k.quad(V(X0, Y, -W), V(X1, Y, -W), V(X1, H, -W), V(X0, H, -W), wl); frames(k, X0 + 1.4, X1 - 1, Y, H, -W, '#bfc4bd', 3, -1); }
  k.quad(V(X0, Y, W), V(X0, Y, z0), V(X0, H, z0), V(X0, H, W), wl); k.quad(V(X1, Y, z0), V(X1, Y, W), V(X1, H, W), V(X1, H, z0), wl);
  for (let x = X0 + 1.4; x < X1; x += 3) k.box(x - 0.08, x + 0.08, H - 0.5, H, z0, W, '#aab0ab', { skip: 'Y', res: 3 }); for (const z of both ? [-10, -5, 0, 5, 10] : [5, 10]) k.box(X0, X1, H - 0.3, H, z - 0.1, z + 0.1, '#a2a8a3', { skip: 'Y', res: 3 });
  for (let x = X0 + 2.9; x < X1; x += 6) for (const z of both ? [-11.4, -4, 4, 11.4] : [3, 10]) lampStrip(k, x, H - 0.52, z, 2.4, 0.42, 'x', 3.4);
  for (const z of both ? [-12.6, -7.5, 7.5, 12.2] : [7.5, 12.2]) k.pipe([[X0, H - 0.62, z], [X1, H - 0.62, z]], 0.09, z < 0 ? RED : '#7d8a86', { res: 6 });
  // yellow lanes and tie-down points on the floor
  for (const z of both ? [-0.2, 0.2] : [0.25]) k.box(X0 + 1, X1 - 1, Y, Y + 0.008, z - 0.06, z + 0.06, YEL, { skip: 'yxXzZ' }); for (let x = X0 + 3; x < X1; x += 2.5) for (let z = both ? -12.5 : 2.5; z < 13; z += 2.5) k.cyl([x, Y, z], [x, Y + 0.01, z], 0.09, 0.09, '#2f3835', { seg: 8 });
  // fire door in the middle, folded to the sides
  const fd = 104; k.box(fd - 0.25, fd + 0.25, H - 0.85, H, z0, W, '#c9782a', { skip: 'Y' }); for (const s of both ? [-1, 1] : [1]) for (let j = 0; j < 4; j++) k.box(fd - 0.7 + j * 0.36, fd - 0.42 + j * 0.36, Y, H - 0.85, s > 0 ? 9.6 : -W + 0.1, s > 0 ? W - 0.1 : -9.6, '#c9782a', { b: 0.02 });
  // tool chests, spare engines on trolleys, fuel tanks on racks, gym corner
  const eng = (x, z, ry) => k.at(x, Y, z, ry, () => { k.box(-1.9, 1.7, 0.28, 0.4, -0.5, 0.5, YEL); for (const a of [-1.5, 1.4]) for (const b of [-0.45, 0.45]) k.cyl([a, 0.16, b - 0.05], [a, 0.16, b + 0.05], 0.16, 0.16, BLK, { seg: 12 }); k.cyl([-1.8, 1, 0], [-0.7, 1, 0], 0.33, 0.39, '#6b5b4c', { seg: 18, r: 0.35, k: 0.8 }); k.cyl([-0.7, 1, 0], [1.0, 1, 0], 0.39, 0.42, '#a3a7a6', { seg: 18, r: 0.3, k: 0.8 }); k.cyl([1.0, 1, 0], [1.7, 1, 0], 0.42, 0.36, '#55606b', { seg: 18, r: 0.3, k: 0.8 }); for (const a of [-1.2, 0.9]) k.box(a - 0.05, a + 0.05, 0.4, 1, -0.45, 0.45, YEL); });
  const chest = (x, z, ry, c) => k.at(x, Y, z, ry, () => { k.box(-0.5, 0.5, 0.12, 1.15, -0.3, 0.3, c, { b: 0.03 }); for (let i = 0; i < 5; i++) k.box(-0.45, 0.45, 0.2 + i * 0.18, 0.35 + i * 0.18, 0.3, 0.315, c, { b: 0.01 }); });
  const tank = (x, z) => k.at(x, Y, z, 0, () => { for (const [y, dz] of [[0.6, -0.5], [0.6, 0.5], [1.4, 0]]) k.tank([-1.7, y, dz], [1.7, y, dz], 0.36, '#c6cac6', { seg: 14 }); for (const a of [-1.2, 1.2]) k.box(a - 0.05, a + 0.05, 0, 1, -1, 1, '#4e5a57'); });
  const side = both ? [1, -1] : [1];
  for (const s of side) { for (const [i, x] of [74.5, 83, 97, 111, 146, 158, 171, 183].entries()) { const z = s * 13.1; if (i % 3 === 0) eng(x, s * 12.7, 0); else if (i % 3 === 1) { chest(x, z, s > 0 ? Math.PI : 0, RED); chest(x + 1.3, z, s > 0 ? Math.PI : 0, '#2d5c8a'); chest(x + 2.6, z, s > 0 ? Math.PI : 0, RED); } else tank(x, s * 12.6); } for (const x of [78, 92, 116, 152, 165, 178]) { k.cyl([x, Y, s * 14.0], [x, Y + 0.95, s * 14.0], 0.2, 0.2, RED, { seg: 14, r: 0.35 }); k.box(x + 0.6, x + 1.3, Y + 1.2, Y + 2, s > 0 ? 13.9 : -14.2, s > 0 ? 14.2 : -13.9, RED, { b: 0.03 }); } }
  for (let i = 0; i < 3; i++) k.at(86.5 + i * 1.2, Y, 13, 0, () => { k.box(-0.4, 0.4, 0.05, 0.2, -0.9, 0.9, BLK, { b: 0.03 }); for (const a of [-0.36, 0.36]) k.cyl([a, 0.2, 0.8], [a, 1.2, 0.85], 0.03, 0.03, STEEL, met); k.box(-0.38, 0.38, 1.1, 1.35, 0.8, 0.9, DARK, { b: 0.02 }); });
}
const cdg_hangar = () => { const k = new Kit({ res: 1.15 }); hangar(k, 1); return [k, { rays: 80, depth: 4, sky: (d) => (d.y > -0.1 ? 1 : 0.25) }]; };

const truck = (k, x, y, z, ry, kind) => k.at(x, y, z, ry, () => {
  const G = '#5c6146', D = '#23261f', wh = (a, r = 0.55) => { for (const s of [-1, 1]) { k.cyl([a, r, s * 0.95], [a, r, s * 1.28], r, r, D, { seg: 16 }); k.cyl([a, r, s * 1.28], [a, r, s * 1.3], r * 0.5, r * 0.45, G, { seg: 12 }); } };
  if (kind === 'griffon') { [-2.5, 0.6, 2.5].forEach((a) => wh(a, 0.6)); k.ext([[-3.7, 0.9], [-3.7, 2.5], [1.7, 2.55], [2.6, 2.4], [3.1, 1.75], [3.75, 1.6], [3.75, 0.85], [3.2, 0.6], [-3.3, 0.6]], -1.2, 1.2, G, { res: 1 }); for (const s of [-1, 1]) for (const a of [-2.6, -1.2, 0.2]) k.box(a, a + 0.75, 1.7, 2.1, s > 0 ? 1.2 : -1.22, s > 0 ? 1.22 : -1.2, '#1d2526'); k.quad(...[[2.62, 2.36, -1], [3.08, 1.8, -1], [3.08, 1.8, 1], [2.62, 2.36, 1]].reverse().map((p) => new T.Vector3(...p)), '#182022', { r: 0.2 }); k.box(-0.6, 0.6, 2.55, 2.8, -0.5, 0.5, G, { b: 0.06 }); }
  else { [-2.6, -1.2, 2.3].forEach((a) => wh(a)); k.box(-3.7, 3.3, 0.75, 1.0, -1.1, 1.1, D); k.box(1.5, 3.5, 1.0, 2.75, -1.2, 1.2, G, { b: 0.12 }); k.box(3.42, 3.52, 1.9, 2.5, -1.05, 1.05, '#182022', { r: 0.2 }); k.box(-3.7, 1.35, 1.0, 1.5, -1.24, 1.24, G); k.ext([[-3.7, 1.5], [-3.7, 2.7], [-3.4, 3.0], [1.05, 3.0], [1.35, 2.7], [1.35, 1.5]], -1.22, 1.22, '#6d7052', { res: 1 }); }
});
const craft = (k, x, y, z) => k.at(x, y, z, 0, () => { // CTM landing craft, 23.8 x 6.35 m, bow ramp towards the stern door
  const G = '#7d8c8f', W = 3.17; k.ext([[-11.9, 0.7], [-11.2, 0.05], [11.9, 0.05], [11.9, 1.0], [-11.9, 1.0]], -W, W, G, { res: 1.6 }); for (const s of [-1, 1]) k.box(-11.4, 11.9, 1.0, 2.5, s > 0 ? W - 0.75 : -W, s > 0 ? W : -W + 0.75, G, { res: 1.6 }); k.box(-11.95, -11.75, 0.8, 3.1, -W + 0.4, W - 0.4, '#6e7d80'); for (let i = 0; i < 6; i++) k.box(-11.74, -11.68, 0.9 + i * 0.36, 1.0 + i * 0.36, -W + 0.6, W - 0.6, '#566265');
  k.box(6.6, 11.9, 1.0, 2.5, -W + 0.7, W - 0.7, G); k.box(7.4, 10.4, 2.5, 4.5, -1.5, 1.5, '#97a4a6', { b: 0.06 }); k.box(7.36, 7.4, 3.55, 4.15, -1.25, 1.25, '#17211f', { r: 0.15 }); for (const s of [-1, 1]) k.box(7.7, 10.1, 3.55, 4.15, s > 0 ? 1.5 : -1.54, s > 0 ? 1.54 : -1.5, '#17211f', { r: 0.15 }); k.cyl([9.4, 4.5, 0], [9.4, 6.0, 0], 0.07, 0.04, '#97a4a6', { seg: 8 }); k.box(-10.8, 6.4, 1.0, 1.04, -W + 0.75, W - 0.75, '#4d5a50');
});
function dock(k, both) { // Mistral: 57.5 x 15.4 x 8.2 m
  const X0 = 2.2, X1 = 59.7, Y = 0.3, H = 8.5, W = 7.7, wl = '#cfd3cd', V = (x, y, z) => new T.Vector3(x, y, z), z0 = both ? -W : 0, FLO = '#3f5a4b';
  k.quad(V(X0, Y, W), V(X1 - 14, Y, W), V(X1 - 14, Y, z0), V(X0, Y, z0), FLO, { r: 0.25 }); k.quad(V(X1 - 14, Y, W), V(X1, Y + 2.5, W), V(X1, Y + 2.5, z0), V(X1 - 14, Y, z0), FLO, { r: 0.35 }); for (let i = 0; i < 46; i++) { const x = X1 - 13.6 + i * 0.3, y = Y + ((x - X1 + 14) / 14) * 2.5; for (const s of both ? [-1, 1] : [1]) k.box(x, x + 0.07, y, y + 0.045, s > 0 ? 0.35 : -W + 0.4, s > 0 ? W - 0.4 : -0.35, '#33493d', { skip: 'yzZ', res: 4 }); }
  k.quad(V(X0, H, z0), V(X1, H, z0), V(X1, H, W), V(X0, H, W), '#b9beb8', { res: 1.6 }); k.box(X0, X1 - 14, Y, Y + 0.01, both ? -0.15 : 0, 0.15, WHITE, { skip: 'yxXzZ' });
  for (const s of both ? [1, -1] : [1]) {
    const z = s * W; s > 0 ? k.quad(V(X1, Y, z), V(X0, Y, z), V(X0, H, z), V(X1, H, z), wl) : k.quad(V(X0, Y, z), V(X1, Y, z), V(X1, H, z), V(X0, H, z), wl);
    frames(k, X0 + 0.6, X1 - 1, Y, H, z, '#b7bdb6', 2.4, s); k.box(X0, X1, Y + 0.4, Y + 1.5, s > 0 ? W - 0.5 : -W, s > 0 ? W : -W + 0.5, WOOD, { res: 2, r: 0.8 }); // timber fender
    k.box(X0 + 2, X1 - 1, 4.9, 5.0, s > 0 ? W - 1.1 : -W, s > 0 ? W : -W + 1.1, '#8b948f', { res: 2 }); for (let x = X0 + 2.5; x < X1 - 1; x += 1.8) k.cyl([x, 5, s * (W - 1.05)], [x, 6, s * (W - 1.05)], 0.02, 0.02, YEL, { seg: 6 }); for (const y of [5.5, 6]) k.pipe([[X0 + 2.5, y, s * (W - 1.05)], [X1 - 1.4, y, s * (W - 1.05)]], 0.022, YEL, { res: 6, seg: 6 });
    for (let i = 0; i < 7; i++) { const x = X0 + 6 + i * 7.2; if (i % 2) for (let j = 0; j < 6; j++) k.pipe([[x + j * 0.14, 3.9, s * (W - 0.5)], [x + j * 0.14, 2.2 + (j % 3) * 0.3, s * (W - 0.55)]], 0.035, ORG, { seg: 6 }); else k.at(x, 3.1, s * (W - 0.5), Math.PI / 2, () => { k.tor(0.36, 0.05, RED, { seg: 16 }); k.tor(0.28, 0.05, RED, { seg: 16 }); }); lampStrip(k, x + 2, 4.88, s * (W - 0.6), 1.4, 0.18, 'x', 1.6); }
  }
  for (let x = X0 + 1.8; x < X1; x += 2.4) k.box(x - 0.08, x + 0.08, H - 0.55, H, z0, W, '#a7ada7', { skip: 'Y', res: 3 }); for (let x = X0 + 6; x < X1; x += 7.2) for (const z of both ? [-4, 4] : [4]) lampStrip(k, x, H - 0.57, z, 2.2, 0.4, 'x', 4.5);
  k.quad(V(X1, Y + 2.5, z0), V(X1, Y + 2.5, W), V(X1, H, W), V(X1, H, z0), wl); k.box(X1 - 0.12, X1, Y + 2.6, H - 0.7, both ? -3.6 : 0, 3.6, '#b9bfba', { b: 0.02 }); for (let i = 0; i < 6; i++) k.box(X1 - 0.18, X1 - 0.12, Y + 2.9 + i * 0.8, Y + 3.0 + i * 0.8, both ? -3.5 : 0, 3.5, '#9ba29d');
  craft(k, 18, Y + 0.05, both ? -3.7 : 3.9); if (both) craft(k, 33, Y + 0.05, 3.7); else craft(k, 43.2 - 1.5, Y + 0.05, 3.9);
  if (both) truck(k, 16.5, Y + 1.09, -3.7, Math.PI, 'griffon'), truck(k, 28, Y + 1.09, 3.7, Math.PI, 'truck');
}
const mistral_dock = () => { const k = new Kit({ res: 0.95 }); dock(k, 1); return [k, { rays: 96, depth: 4, sky: (d) => (d.x < -0.2 ? (d.y > 0 ? 1.4 : 0.5) : 0.1) }]; };

// ---------------------------------------------------------------- cutaways
async function hull(id, re) {
  const d = await io.read(`${SHIPS}/${id}.glb`), P = []; for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (!m || !re.test(n.getName())) continue; const M = new T.Matrix4().fromArray(n.getWorldMatrix()), v = new T.Vector3(); for (const p of m.listPrimitives()) for (const i of p.getIndices().getArray()) { v.fromArray(p.getAttribute('POSITION').getElement(i, [])).applyMatrix4(M); P.push(v.x, v.y, v.z); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const b = new MeshBVH(g), r = new T.Ray();
  return (x, y) => { let m = 0; for (const s of [1, -1]) { r.origin.set(x, y, s * 70); r.direction.set(0, 0, -s); const h = b.raycastFirst(r, T.DoubleSide); if (h) m = Math.max(m, Math.abs(h.point.z)); } return m; };
}
class Cut { // rooms like a doll's house: floor, back wall and sides, open towards the viewer at z = 0
  constructor(k, half) { this.k = k; this.half = half; }
  hb(x0, x1, y0, y1) { if (this.deck && y0 > this.deck) return 8; return Math.min(...[x0 + 0.1, (x0 + x1) / 2, x1 - 0.1].flatMap((x) => [y0 + 0.15, y1 - 0.1].map((y) => this.half(x, y)))) - 0.25; }
  bay(x0, x1, y0, y1, tint, { d = 5.2, lamp = 1, e = 1.5, floor, step } = {}) {
    const k = this.k, zb = Math.min(d, this.hb(x0, x1, y0, y1)); if (zb < 0.6) return 0; const V = (x, y, z) => new T.Vector3(x, y, z), T0 = 0.13;
    k.quad(V(x0, y0, zb), V(x1, y0, zb), V(x1, y0, 0), V(x0, y0, 0), floor || '#7d8583'); k.quad(V(x0, y1 - T0, 0), V(x1, y1 - T0, 0), V(x1, y1 - T0, zb), V(x0, y1 - T0, zb), '#dfe2dd'); k.quad(V(x1, y0, zb), V(x0, y0, zb), V(x0, y1 - T0, zb), V(x1, y1 - T0, zb), tint); k.quad(V(x0, y0, zb), V(x0, y0, 0), V(x0, y1, 0), V(x0, y1, zb), tint); k.quad(V(x1, y0, 0), V(x1, y0, zb), V(x1, y1, zb), V(x1, y1, 0), tint);
    if (lamp) { const n = Math.max(1, Math.round((x1 - x0) / (step || 4))); for (let i = 0; i < n; i++) lampStrip(k, x0 + ((i + 0.5) * (x1 - x0)) / n, y1 - T0 - 0.03, zb * 0.45, Math.min(1.4, (x1 - x0) / n * 0.5), 0.26, 'x', e); } return zb;
  }
  // the sawn edges, in one bright colour so that floors and walls read as a section
  edge(x0, x1, y0, y1) { this.k.box(x0, x1, y0, y1, -0.03, 0.02, CUT, { res: 3, skip: 'Z' }); }
  frame(x0, x1, y0, y1, t = 0.13) { this.edge(x0 - t / 2, x1 + t / 2, y0 - t, y0); this.edge(x0 - t / 2, x1 + t / 2, y1 - t, y1); this.edge(x0 - t / 2, x0 + t / 2, y0, y1 - t); this.edge(x1 - t / 2, x1 + t / 2, y0, y1 - t); }
  row(x0, x1, y0, y1, n, tint, fit, o) { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, z = this.bay(a, a + w, y0, y1, tint, o); if (!z) continue; this.frame(a, a + w, y0, y1); this.k.at(a, y0, 0, 0, () => fit?.(this.k, w, z, i)); } }
}
const BUNK = '#eef0ea', cabin = (k, w, z, i) => { const c = ['#3f5f86', '#7a3f3a', '#4a6b52'][i % 3]; for (let j = 0; j < (w > 3.2 ? 2 : 1); j++) { const x = j ? w - 1.05 : 0.15; for (const y of [0.35, 1.05, 1.75].slice(0, z > 2 ? 3 : 2)) { k.box(x, x + 0.9, y, y + 0.08, z - 2.1, z - 0.1, '#9aa19b'); k.box(x + 0.03, x + 0.87, y + 0.08, y + 0.2, z - 2.05, z - 0.15, c, { b: 0.04 }); k.box(x + 0.1, x + 0.8, y + 0.2, y + 0.28, z - 0.55, z - 0.2, BUNK, { b: 0.03 }); } } locker(k, w / 2, z - 0.3, 0.45, 0.8, 1.9, '#c7a878', Math.PI / 2); if (z > 3.4) { k.box(w / 2 - 0.5, w / 2 + 0.5, 0.7, 0.75, 0.6, 1.3, WOOD); k.box(w / 2 - 0.04, w / 2 + 0.04, 0, 0.7, 0.9, 1, STEEL); } },
  mess = (k, w, z) => { for (let x = 1.1; x < w - 0.6; x += 2.1) for (let q = 0.9; q < z - 0.5; q += 1.9) { k.box(x - 0.6, x + 0.6, 0.7, 0.75, q - 0.4, q + 0.4, '#d8c9a6', { b: 0.01 }); k.cyl([x, 0, q], [x, 0.7, q], 0.05, 0.05, STEEL, { seg: 8 }); for (const s of [-1, 1]) for (const a of [-0.3, 0.3]) { k.box(x + a - 0.19, x + a + 0.19, 0.42, 0.47, q + s * 0.65 - 0.19, q + s * 0.65 + 0.19, '#c2542f', { b: 0.01 }); k.box(x + a - 0.19, x + a + 0.19, 0.47, 0.86, q + s * 0.84 - 0.02, q + s * 0.84 + 0.02, '#c2542f'); } } },
  galley = (k, w, z) => { k.box(0.3, w - 0.3, 0, 0.9, z - 0.75, z - 0.05, '#c9ced0', { r: 0.3, k: 0.6 }); k.box(0.5, w - 0.5, 1.65, 2.05, z - 0.9, z - 0.1, '#b4babc', { r: 0.3, k: 0.6 }); for (let x = 0.9; x < w - 0.6; x += 1.1) { k.cyl([x, 0.9, z - 0.4], [x, 1.2, z - 0.4], 0.22, 0.22, '#dfe3e4', { seg: 14, r: 0.25, k: 0.7 }); } if (z > 3) k.box(0.8, w - 0.8, 0, 0.88, 1.2, 1.9, '#d2d6d7', { r: 0.3, k: 0.6 }); },
  ward = (k, w, z) => { for (let x = 1; x < w - 0.5; x += 1.9) { k.box(x - 0.45, x + 0.45, 0.45, 0.6, z - 2.2, z - 0.2, '#f1f3f1', { b: 0.03 }); k.box(x - 0.42, x + 0.42, 0.6, 0.68, z - 2.1, z - 0.8, '#7fb3c9', { b: 0.03 }); k.box(x - 0.42, x + 0.42, 0.3, 1.0, z - 0.2, z - 0.14, STEEL); k.cyl([x + 0.65, 0, z - 0.5], [x + 0.65, 1.7, z - 0.5], 0.018, 0.018, STEEL, { seg: 6 }); k.box(x + 0.58, x + 0.72, 1.4, 1.65, z - 0.56, z - 0.5, '#dfeef4'); } },
  theatre = (k, w, z) => { k.box(w / 2 - 0.95, w / 2 + 0.95, 0.8, 0.95, z / 2 - 0.3, z / 2 + 0.3, '#3c8f87', { b: 0.04 }); k.cyl([w / 2, 0, z / 2], [w / 2, 0.8, z / 2], 0.2, 0.14, STEEL, met); k.cyl([w / 2, 1.85, z / 2], [w / 2, 1.95, z / 2], 0.42, 0.36, '#f4f6f6', { seg: 20 }); k.pipe([[w / 2, 1.95, z / 2], [w / 2 + 0.5, 2.3, z / 2 + 0.3]], 0.03, WHITE); locker(k, w - 0.6, z - 0.3, 0.9, 0.5, 1.7, '#e6ecec', Math.PI / 2); screen(k, 0.4, 1.4, z - 0.5, 0.6, 0.4, 6, -Math.PI / 2 - 0.4); },
  ops = (k, w, z) => { for (let q = 1.2; q < z; q += 1.9) for (let x = 0.9; x < w - 0.6; x += 1.25) { k.at(x, 0, q, 0, () => { k.box(0.1, 0.6, 0, 0.72, -0.5, 0.5, '#5d6a76', { b: 0.02 }); screen(k, 0.3, 1.0, 0, 0.8, 0.42, [0, 1, 12, 5, 11][Math.round(x + q) % 5], 0, -0.12); k.box(-0.62, -0.18, 0.4, 0.48, -0.2, 0.2, '#1f3a63', { b: 0.03 }); k.box(-0.66, -0.6, 0.48, 0.95, -0.2, 0.2, '#1f3a63', { b: 0.02 }); }); } screen(k, w - 0.12, 1.6, z / 2, Math.min(2.2, z - 0.8), 0.9, 1); },
  store = (k, w, z, i) => { for (let q = 0.6; q < z - 0.4; q += 1.5) for (let x = 0.7; x < w - 0.5; x += 1.25) { const h = 0.7 + (((x * 7 + q * 3 + i * 5) | 0) % 3) * 0.45; k.box(x - 0.45, x + 0.45, 0, h, q, q + 1, ['#a98a5b', '#8d9a7b', '#7e8b97'][((x + q + i) | 0) % 3], { b: 0.02 }); } },
  shop = (k, w, z) => { k.box(0.3, w - 0.3, 0.85, 0.92, z - 0.8, z - 0.05, WOOD); for (let x = 0.5; x < w - 0.4; x += 1.4) { k.box(x, x + 0.6, 0, 0.85, z - 0.75, z - 0.1, ['#3c6a92', RED][((x * 2) | 0) % 2]); k.box(x, x + 0.5, 0.92, 1.25, z - 0.6, z - 0.25, '#8a9599', { b: 0.03 }); } if (z > 3) { k.box(w / 2 - 0.6, w / 2 + 0.6, 0, 1, 1.1, 1.9, '#5f7f72', { b: 0.04 }); k.cyl([w / 2 - 0.3, 1.0, 1.5], [w / 2 - 0.3, 1.7, 1.5], 0.12, 0.12, STEEL, met); } };
const tanks = (c, x0, x1, y0, y1, n, col, d) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const z = c.bay(x0 + i * w, x0 + i * w + w, y0, y1, col, { d: d || 4, lamp: 0, floor: col }); if (z) c.frame(x0 + i * w, x0 + i * w + w, y0, y1); } };
const reactor = (k, x, y0, z, H, R) => { // containment with the reactor, the steam generator on top of it, drawn as a simple shape
  const Y = '#e4bf33'; k.cyl([x, y0, z], [x, y0 + H * 0.78, z], R, R, Y, { seg: 32, open: 1, r: 0.45 }); let r0 = R, h0 = y0 + H * 0.78; for (const [a, b] of [[0.9, 0.1], [0.68, 0.17], [0.36, 0.21], [0.02, 0.22]]) { k.cyl([x, h0, z], [x, y0 + H * (0.78 + b), z], r0, R * a, Y, { seg: 32, open: 1, r: 0.45 }); r0 = R * a; h0 = y0 + H * (0.78 + b); } for (const f of [0.14, 0.46, 0.78]) k.cyl([x, y0 + H * f - 0.08, z], [x, y0 + H * f + 0.08, z], R + 0.07, R + 0.07, '#c9a32a', { seg: 32 });
};
const turbine = (k, x, y, z, L, R, c = '#7a6bb0') => { k.cyl([x, y, z], [x + L * 0.4, y, z], R * 0.7, R, c, { seg: 22, r: 0.4 }); k.cyl([x + L * 0.4, y, z], [x + L * 0.62, y, z], R, R, c, { seg: 22, r: 0.4 }); k.cyl([x + L * 0.62, y, z], [x + L, y, z], R, R * 0.62, c, { seg: 22, r: 0.4 }); for (const f of [0.02, 0.4, 0.62, 0.98]) k.cyl([x + L * f - 0.06, y, z], [x + L * f + 0.06, y, z], R * 1.08, R * 1.08, '#5b4f8a', { seg: 22 }); k.box(x, x + L, y - R - 0.5, y - R * 0.6, z - R * 0.8, z + R * 0.8, '#3a4046'); };
const gear = (k, x, y, z, L, R) => { k.box(x, x + L, y - R, y + R * 0.4, z - R * 1.1, z + R * 1.1, '#5f8aa8', { b: 0.12 }); k.cyl([x, y + R * 0.4, z], [x + L, y + R * 0.4, z], R * 0.8, R * 0.8, '#5f8aa8', { seg: 20 }); };
const diesel = (k, x, y, z, L, c = '#d9903a') => { k.box(x, x + L * 0.64, y + 0.35, y + 1.7, z - 0.95, z + 0.95, c, { b: 0.06 }); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.at(x + 0.35 + (i * (L * 0.64 - 0.7)) / 7, y + 1.7, z + s * 0.5, 0, () => k.box(-0.2, 0.2, 0, 0.6, -0.25, 0.25, '#b7bcbd', { b: 0.04 }), 0, s * 0.4); k.cyl([x + 0.2, y + 2.35, z], [x + L * 0.64, y + 2.35, z], 0.2, 0.2, '#c9cdcd', { seg: 12, ...met }); k.cyl([x + L * 0.68, y + 1.15, z], [x + L, y + 1.15, z], 0.85, 0.85, '#4d7ea3', { seg: 22 }); k.box(x, x + L, y, y + 0.35, z - 1, z + 1, '#34393d'); };
const eng = (c, x0, x1, y0, y1, d = 9) => { const z = c.bay(x0, x1, y0, y1, '#aebcb7', { d, floor: '#59635f', e: 2.6, step: 5 }); c.frame(x0, x1, y0, y1); return z; };

async function cdg_cut() {
  const k = new Kit({ res: 1.5 }), c = new Cut(k, await hull('cdg', /^Hull_mesh/)); c.deck = 14; hangar(k, 0); c.edge(50, 188, 7.6, 7.75); c.edge(50, 188, 13.85, 14.15); for (const x of [50, 188]) c.edge(x - 0.08, x + 0.08, 7.7, 14);
  // gallery deck between the hangar and the flight deck
  c.row(24, 62, 14.3, 16.95, 7, '#c9b9a0', shop); c.row(62, 100, 14.3, 16.95, 8, '#c7d3dc', mess); c.row(100, 152, 14.3, 16.95, 9, '#aebfd2', ops); c.row(152, 187, 14.3, 16.95, 8, '#e0d4bd', cabin); 
  for (let i = 0; i < 5; i++) { const x = 187 + i * 12.6; const z = c.bay(x, x + 12.6, 14.3, 16.95, '#b9c4c2', { d: 6 }); if (z) { c.frame(x, x + 12.6, 14.3, 16.95); } } for (const z of [1.3, 1.95]) k.cyl([188, 16.3, z], [249, 16.3, z], 0.26, 0.26, '#c9782a', { seg: 14, r: 0.35, res: 8 }); // steam catapult cylinders
  // aft of the hangar: aircraft workshops; forward: stores, cabins, anchor gear
  c.row(12, 50, 7.75, 10.9, 6, '#d6c69e', shop); c.row(12, 50, 10.95, 14.2, 6, '#d0cdb8', shop); c.row(188, 232, 10.95, 14.2, 10, '#e0d4bd', cabin); c.row(188, 228, 7.75, 10.9, 9, '#e0d4bd', cabin);
  { const z = c.bay(232, 250, 10.95, 14.2, '#b3bfc1', { d: 6 }); c.frame(232, 250, 10.95, 14.2); k.cyl([238, 10.95, 1.8], [238, 12.3, 1.8], 0.8, 0.65, '#4d5a5e', { seg: 20 }); k.cyl([243, 10.95, 1.8], [243, 12.3, 1.8], 0.8, 0.65, '#4d5a5e', { seg: 20 }); for (let i = 0; i < 22; i++) k.box(238.8 + i * 0.5, 239.15 + i * 0.5, 11.15, 11.32, i % 2 ? 1.65 : 1.72, i % 2 ? 1.95 : 1.88, DARK, { b: 0.04 }); }
  // below the hangar: kitchens and food aft, dining, hospital, then living spaces
  c.row(14, 34, 5.0, 7.55, 4, '#b7cbd3', store); c.row(34, 56, 5.0, 7.55, 4, '#d3dadb', galley); c.row(56, 92, 5.0, 7.55, 5, '#ead9ae', mess); c.row(92, 116, 5.0, 7.55, 4, '#d6ebea', ward); c.row(116, 126, 5.0, 7.55, 2, '#bfe0de', theatre); c.row(126, 226, 5.0, 7.55, 24, '#e0d4bd', cabin);
  c.row(14, 84, 2.3, 4.9, 17, '#e0d4bd', cabin); c.row(172, 222, 2.3, 4.9, 12, '#e0d4bd', cabin); c.row(172, 214, -0.5, 2.2, 9, '#c3cbb8', store); c.row(172, 206, -3.3, -0.6, 7, '#c3cbb8', store); c.row(40, 84, -0.5, 2.2, 8, '#c3cbb8', store);
  { const z = c.bay(16, 40, -0.5, 2.2, '#b3bfc1', { d: 7 }); c.frame(16, 40, -0.5, 2.2); }
  // machinery: two reactors, each with its own turbines, shafts to the screws
  const Y0 = -6.9, Y1 = 4.9; eng(c, 84, 104, Y0, Y1, 12); eng(c, 104, 118, Y0, Y1, 12); eng(c, 118, 134, Y0, Y1, 12); eng(c, 134, 148, Y0, Y1, 12); eng(c, 148, 172, Y0, Y1, 12);
  reactor(k, 111, Y0 + 0.2, 5.4, 11, 4.6); reactor(k, 141, Y0 + 0.2, 5.4, 11, 4.6); turbine(k, 93, -1.4, 7.4, 9.6, 2); gear(k, 86.5, -2.6, 7.4, 5, 2.4); turbine(k, 159.5, -1.4, 7.4, 9.6, 2, '#8d7fc2'); gear(k, 152, -2.6, 7.4, 5.4, 2.4); k.box(94, 102, -6.6, -4, 5.8, 9.2, '#6d7c86', { b: 0.2 }); k.box(160, 169, -6.6, -4, 5.8, 9.2, '#6d7c86', { b: 0.2 });
  for (let i = 0; i < 3; i++) { turbine(k, 119.5 + (i % 2) * 7.3, -5 + (i > 1 ? 5.2 : 0), 3.4, 6.4, 1.15, '#4d9a8c'); } for (const x of [120, 123.5, 127, 130.5]) rack(k, x, x + 2.6, 0.4, 2.8, 8, 9.2, '#9aa5aa', 3); k.box(118.2, 133.8, 0.1, 0.25, 2, 11, '#7d8583', { res: 3 });
  k.cyl([17.6, -5.6, 7.6], [86.5, -3.6, 7.4], 0.42, 0.42, '#c8ccca', { seg: 16, ...met, res: 8 }); k.pipe([[111, 2.6, 5.4], [111, 3.8, 5.4], [98, 3.8, 7.4], [98, 0.4, 7.4]], 0.32, '#d8dcd9', { seg: 14 }); k.pipe([[141, 2.6, 5.4], [141, 3.8, 5.4], [164, 3.8, 7.4], [164, 0.4, 7.4]], 0.32, '#d8dcd9', { seg: 14 });
  tanks(c, 84, 172, -8.6, Y0 - 0.1, 14, '#7d5f3c'); tanks(c, 48, 84, -4, -0.6, 8, '#7d5f3c'); tanks(c, 48, 84, -7.6, -4.1, 8, '#7d5f3c'); tanks(c, 172, 206, -6.8, -3.4, 7, '#7d5f3c'); tanks(c, 214, 236, -2.4, 2.2, 6, '#54707f');
  return [k, { rays: 72, depth: 3, sky: () => 0.55 }];
}

async function mistral_cut() {
  const k = new Kit({ res: 1.35 }), c = new Cut(k, await hull('mistral', /^Hull_mesh/)); dock(k, 0); c.edge(2, 59.7, 0.1, 0.3); c.edge(2, 59.7, 8.5, 8.75); c.edge(59.6, 59.85, 0.3, 8.6);
  // helicopter hangar, 1,800 m2, with the big lift at the stern
  const HY = 14.7, HT = 20.55; { const V = (x, y, z) => new T.Vector3(x, y, z), W = 13.6; k.quad(V(3, HY, W), V(92, HY, W), V(92, HY, 0), V(3, HY, 0), '#5c6a72', { r: 0.35 }); k.quad(V(3, HT, 0), V(92, HT, 0), V(92, HT, W), V(3, HT, W), '#c6cac6', { res: 2.4 }); k.quad(V(92, HY, W), V(3, HY, W), V(3, HT, W), V(92, HT, W), '#d7dad5'); k.quad(V(92, HY, 0), V(92, HY, W), V(92, HT, W), V(92, HT, 0), '#d7dad5'); k.quad(V(3, HY, W), V(3, HY, 0), V(3, HT, 0), V(3, HT, W), '#d7dad5'); frames(k, 5, 91, HY, HT, W, '#bfc4bd', 3, 1); for (let x = 5; x < 92; x += 3) k.box(x - 0.08, x + 0.08, HT - 0.45, HT, 0, W, '#aab0ab', { skip: 'Y', res: 3 }); for (let x = 6.5; x < 92; x += 6) for (const z of [3.5, 9.5]) lampStrip(k, x, HT - 0.47, z, 2, 0.32, 'x', 2.4); k.box(3.2, 18, HY, HY + 0.012, 0, 7.5, '#8c8f3a', { skip: 'yxXzZ' }); k.box(18, 18.3, HY, HY + 0.02, 0, 9, YEL); for (let x = 24; x < 90; x += 16) { k.box(x, x + 2.6, HY, HY + 1.1, 12.4, 13.3, [RED, '#2d5c8a'][(x / 16) & 1], { b: 0.04 }); k.cyl([x + 5, HY, 13], [x + 5, HY + 0.9, 13], 0.2, 0.2, RED, { seg: 12 }); } }
  c.edge(3, 92, HY - 0.2, HY); c.edge(3, 92, HT, HT + 0.35); for (const x of [3, 92]) c.edge(x - 0.1, x + 0.1, HY, HT);
  // vehicle decks
  const veh = (x0, x1, y0, y1, n) => { const V = (x, y, z) => new T.Vector3(x, y, z), W = Math.min(13.5, c.hb(x0, x1, y0, y1)); k.quad(V(x0, y0, W), V(x1, y0, W), V(x1, y0, 0), V(x0, y0, 0), '#55605a'); k.quad(V(x0, y1 - 0.15, 0), V(x1, y1 - 0.15, 0), V(x1, y1 - 0.15, W), V(x0, y1 - 0.15, W), '#c3c8c2', { res: 2.4 }); k.quad(V(x1, y0, W), V(x0, y0, W), V(x0, y1, W), V(x1, y1, W), '#d3d7d1'); k.quad(V(x0, y0, W), V(x0, y0, 0), V(x0, y1, 0), V(x0, y1, W), '#d3d7d1'); k.quad(V(x1, y0, 0), V(x1, y0, W), V(x1, y1, W), V(x1, y1, 0), '#d3d7d1'); frames(k, x0 + 1.5, x1 - 1, y0, y1 - 0.15, W, '#bcc2bb', 3, 1); for (let x = x0 + 3; x < x1; x += 6) for (const z of [3, 9]) lampStrip(k, x, y1 - 0.18, z, 1.9, 0.3, 'x', 2.2); c.frame(x0, x1, y0, y1, 0.18); let i = 0; for (let x = x0 + 5; x < x1 - 4; x += 8.6) for (const z of [2.1, 6, 9.9]) if (z < W - 1.6) truck(k, x + (i % 2) * 0.4, y0, z, 0, (i++ * 5 + (x | 0)) % 7 < 3 ? 'griffon' : 'truck'); };
  veh(4, 92, 8.8, 14.5); veh(60, 128, 3.0, 8.6);
  // forward block: command centre and hospital, crew and troops
  c.row(92, 124, 17.7, 20.55, 5, '#aebfd2', ops); c.row(92, 112, 14.7, 17.55, 4, '#d6ebea', ward); c.row(112, 124, 14.7, 17.55, 2, '#bfe0de', theatre); c.row(124, 178, 17.7, 20.55, 13, '#e0d4bd', cabin); c.row(124, 180, 14.7, 17.55, 14, '#e0d4bd', cabin); c.row(92, 128, 11.75, 14.6, 5, '#ead9ae', mess); c.row(92, 128, 8.8, 11.65, 9, '#e0d4bd', cabin); c.row(128, 178, 11.75, 14.6, 13, '#e0d4bd', cabin); c.row(128, 170, 8.8, 11.65, 10, '#e0d4bd', cabin); c.row(128, 142, 5.95, 8.65, 3, '#d3dadb', galley); c.row(142, 164, 5.95, 8.65, 6, '#c3cbb8', store); c.row(128, 158, 3.0, 5.85, 8, '#c3cbb8', store);
  { const z = c.bay(180, 192, 14.7, 20.2, '#b3bfc1', { d: 5 }); c.frame(180, 192, 14.7, 20.2); k.cyl([185, 14.7, 1.6], [185, 16, 1.6], 0.75, 0.6, '#4d5a5e', { seg: 20 }); }
  // machinery: three large diesel generators, one small one, electric pods at the stern
  eng(c, 64, 82, -5, 2.8, 10); eng(c, 82, 104, -5, 2.8, 10); eng(c, 104, 122, -5, 2.8, 10); diesel(k, 84, -4.8, 3.4, 10.4); diesel(k, 84, -4.8, 7.6, 10.4); diesel(k, 106, -4.8, 3.4, 10.4); diesel(k, 107, -4.8, 7.4, 6.4, '#c9b13a'); for (let i = 0; i < 6; i++) rack(k, 65.5 + i * 2.7, 67.9 + i * 2.7, -4.9, -2.4, 5.4, 6.6, '#9fb0ba', 3); for (let i = 0; i < 4; i++) rack(k, 66 + i * 4, 68.6 + i * 4, -4.9, -3.4, 1.4, 3, '#5f7f9c', 2);
  k.pipe([[89, -2.4, 3.4], [89, 2.2, 3.4], [96, 2.4, 8.6]], 0.42, '#8d9397', { seg: 14 }); k.pipe([[111, -2.4, 3.4], [111, 2.2, 3.4], [100, 2.4, 8.6]], 0.42, '#8d9397', { seg: 14 });
  tanks(c, 20, 60, -3.4, 0.0, 9, '#54707f'); tanks(c, 122, 160, -4.6, 2.8, 8, '#7d5f3c'); tanks(c, 64, 122, -6.1, -5.15, 12, '#7d5f3c'); { const z = c.bay(8, 20, -2.4, 0.0, '#aebcb7', { d: 9 }); c.frame(8, 20, -2.4, 0); k.cyl([10.4, -2.4, 6.6], [10.4, -0.6, 6.6], 1.5, 1.5, '#4d7ea3', { seg: 24 }); }
  return [k, { rays: 72, depth: 3, sky: () => 0.55 }];
}

async function suffren_cut() { // modelled towards +z and mirrored: the port half stays
  const k = new Kit({ res: 0.75, flip: -1 }), f = await hull('suffren', /^Hull_mesh/), c = new Cut(k, f), CY = -2.6, R = 3.95;
  const zAt = (y, r = R) => Math.sqrt(Math.max(0, r * r - (y - CY) ** 2));
  // pressure hull: a half tube with ring frames, bulkheads between compartments
  const N = 18, P = (x, i, r) => { const w = -Math.PI / 2 + (i / N) * Math.PI; return new T.Vector3(x, CY + Math.sin(w) * r, Math.cos(w) * r); }, tube = (x0, x1, r0, r1, col) => { for (let i = 0; i < N; i++) k.quad(P(x1, i, r1), P(x0, i, r0), P(x0, i + 1, r0), P(x1, i + 1, r1), col, { sm: 1, res: 1.2 }); };
  const bul = (x, r, t = 0.12, col = '#9fc3d6') => { for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const o = new T.Vector3(x + s * t, CY, 0), a = P(x + s * t, i, r), b = P(x + s * t, i + 1, r); s > 0 ? k.tri(o, b, a, col) : k.tri(o, a, b, col); } k.box(x - t, x + t, CY - r, CY + r, -0.03, 0.02, CUT, { skip: 'Z', res: 2 }); };
  const zones = [[12, 23, '#8f87b8', 2.7, 3.45], [23, 32, '#9fb4c2', 3.45, R], [32, 41.5, '#d9c98a', R, R], [41.5, 50, '#a9b3c4', R, R], [50, 64, '#b9d0b0', R, R], [64, 78, '#e3c9a4', R, R], [78, 90.5, '#c2cfc4', R, 3.55]];
  for (const [a, b, col, r0, r1] of zones) { tube(a, b, r0, r1, col); for (let x = a + 0.7; x < b - 0.3; x += 1.1) { const r = r0 + ((x - a) / (b - a)) * (r1 - r0); for (let i = 0; i < N; i++) { const p = P(x, i, r - 0.02), q = P(x, i + 1, r - 0.02), p2 = P(x, i, r - 0.2), q2 = P(x, i + 1, r - 0.2); k.quad(p, q, q2, p2, '#d5d9d6', { res: 3 }); k.quad(p2, q2, q, p, '#d5d9d6', { res: 3 }); } } const n = Math.round((b - a) / 3); for (let i = 0; i < n; i++) k.box(a + (i * (b - a)) / n, a + ((i + 1) * (b - a)) / n, 0, 0, 0, 0, CUT); for (const s of [1, -1]) { const st = 8; for (let i = 0; i < st; i++) { const xa = a + (i * (b - a)) / st, xb = a + ((i + 1) * (b - a)) / st, r = r0 + ((i + 0.5) / st) * (r1 - r0); k.box(xa, xb, s > 0 ? CY + r - 0.05 : CY - r - 0.07, s > 0 ? CY + r + 0.07 : CY - r + 0.05, -0.03, 0.02, CUT, { skip: 'Z', res: 2 }); } } }
  for (const [x, r] of [[12, 2.7], [23, 3.45], [32, R], [41.5, R], [50, R], [64, R], [78, R], [90.5, 3.55]]) bul(x, r);
  const deck = (x0, x1, y, r = R) => { const z = zAt(y, r) - 0.03; k.box(x0 + 0.12, x1 - 0.12, y - 0.1, y, 0, z, '#8b9490', { res: 1 }); c.edge(x0 + 0.12, x1 - 0.12, y - 0.1, y); return z; }, light = (x0, x1, y, z = 1.6, e = 1.3) => { for (let x = x0 + 1.3; x < x1 - 0.6; x += 2.4) lampStrip(k, x, y, z, 1, 0.2, 'x', e); }, wallz = (x, y0, y1, col = '#e6e2d6') => { const z = Math.min(zAt(y0), zAt(y1)) - 0.05; k.box(x - 0.03, x + 0.03, y0, y1, 0, z, col); c.edge(x - 0.03, x + 0.03, y0, y1); };
  // aft: turbines, gearing and the electric motor on the shaft
  k.cyl([5.6, -2.9, 0.05], [16, CY, 0.05], 0.26, 0.26, '#c8ccca', { seg: 18, ...met }); k.cyl([13.4, CY, 0.9], [16.6, CY, 0.9], 1.7, 1.7, '#6a5bab', { seg: 28, r: 0.4 }); for (const x of [13.6, 14.4, 15.2, 16]) k.cyl([x, CY, 0.9], [x + 0.15, CY, 0.9], 1.78, 1.78, '#51458a', { seg: 28 }); turbine(k, 17.4, CY + 0.5, 1.5, 4.8, 1.15, '#7a6bb0'); k.box(12.4, 22.6, CY - 2.2, CY - 1.95, 0.05, 1.7, '#a03b33'); light(12.5, 22.5, CY + 2.35, 0.9, 1.6);
  deck(23, 32, -2.3, 3.6); for (let i = 0; i < 4; i++) { rack(k, 23.8 + i * 2, 25.3 + i * 2, -2.3, -0.4, 1.7, 2.7, '#a39a86'); } turbine(k, 24, -4.3, 1.5, 3.6, 0.85, '#4d9a8c'); turbine(k, 28, -4.3, 1.5, 3.3, 0.85, '#4d9a8c'); light(23, 32, 0.85, 1.2, 1.4); light(23, 32, -2.5, 1.4, 1.4);
  // reactor compartment
  reactor(k, 35, -6.1, 1.85, 6.2, 1.75); k.cyl([38.7, -5.4, 1.6], [38.7, -1.2, 1.6], 1.05, 1.05, '#e9cf5c', { seg: 24, open: 1 }); k.tank([38.7, -5.3, 1.6], [38.7, -1.3, 1.6], 1.04, '#e9cf5c', { seg: 24 }); k.pipe([[35.6, -1.3, 1.85], [36.6, -0.5, 1.8], [38, -0.6, 1.7]], 0.2, '#d8dcd9', { seg: 12 }); k.pipe([[38.7, -0.4, 1.6], [38.7, 0.6, 1.6], [31, 0.6, 1.6], [24, 0.5, 1.6], [20, -0.4, 1.5]], 0.16, '#d8dcd9', { seg: 12 }); light(32.4, 41, 0.9, 1.9, 1.6);
  // auxiliary machines and electricity
  deck(41.5, 50, -1.1); deck(41.5, 50, -3.9); for (let i = 0; i < 3; i++) k.tank([42.8 + i * 2.6, -0.1, 1.9], [44.2 + i * 2.6, -0.1, 1.9], 0.55, '#7f8fb8', { seg: 16 }); for (let i = 0; i < 5; i++) rack(k, 42.2 + i * 1.5, 43.4 + i * 1.5, -3.9, -1.9, 2, 3, i % 2 ? '#a65a48' : '#b8b5a8'); for (let i = 0; i < 2; i++) diesel(k, 42.2 + i * 3.9, -6.2, 1.2, 3.4); light(41.5, 50, 1.0, 1.2); light(41.5, 50, -1.25); light(41.5, 50, -4.05, 1.2);
  // control room on the upper deck, just behind the sail
  deck(50, 64, -1.1); deck(50, 64, -3.9); wallz(60.4, -1.1, 0.9, '#bfe0b4'); k.at(0, -1.1, 0, 0, () => { for (let i = 0; i < 5; i++) { const x = 51.6 + i * 1.5; k.at(x, 0, 2.35, -Math.PI / 2, () => { k.box(0.05, 0.5, 0, 0.75, -0.6, 0.6, '#5f8a55', { b: 0.02 }); screen(k, 0.25, 1.0, 0, 0.9, 0.42, [4, 10, 1, 12, 5][i], 0, -0.15); screen(k, 0.36, 1.46, 0, 0.9, 0.34, [0, 4, 14, 3, 13][i], 0, -0.3); }); seat(k, x, 1.5, -Math.PI / 2, '#1a2540', { h: 0.46, hi: 0.5 }); } k.box(54, 55.7, 0, 0.9, 0.05, 0.6, '#d5dbe0', { b: 0.03 }); screen(k, 54.85, 0.95, 0.32, 1.4, 0.45, 2, 0, -1.57); seat(k, 52.3, 0.4, 0, BLK, { h: 0.7 }); for (let i = 0; i < 3; i++) rack(k, 61 + i, 61.8 + i, 0, 1.75, 1.7, 2.6, '#8fab84', 1); });
  for (let i = 0; i < 6; i++) rack(k, 50.8 + i * 2.1, 52.5 + i * 2.1, -3.9, -1.8, 2, 3.2, ['#8f7f9c', '#a9a3b2'][i % 2], 3); for (let i = 0; i < 12; i++) k.box(50.6 + i * 1.1, 51.5 + i * 1.1, -5.9, -4.75, 0.2, 1.8, '#59616f', { b: 0.04 }), k.box(50.7 + i * 1.1, 51.4 + i * 1.1, -4.75, -4.7, 0.3, 1.7, '#b08a3c'); light(50, 60, 1.0, 1.2); light(50, 64, -1.25); light(50, 64, -4.05, 1.0);
  // living spaces: messes, galley, cabins
  deck(64, 78, -1.1); deck(64, 78, -3.9); wallz(69, -1.1, 0.9); wallz(73.6, -1.1, 0.9); k.at(64.2, -1.1, 0, 0, () => mess(k, 4.6, 2.7)); k.at(69.1, -1.1, 0, 0, () => mess(k, 4.4, 2.7)); k.at(73.7, -1.1, 0, 0, () => galley(k, 4.2, 2.6)); for (let i = 0; i < 5; i++) { if (i) wallz(64 + i * 2.8, -3.9, -1.2); k.at(64.05 + i * 2.8, -3.9, 0, 0, () => cabin(k, 2.7, 3.2, i)); } for (let i = 0; i < 7; i++) k.box(64.8 + i * 1.85, 66.2 + i * 1.85, -5.8, -4.5, 0.3, 2, ['#a98a5b', '#8d9a7b', '#c9d5da'][i % 3], { b: 0.03 }); light(64, 78, 1.0, 1.1); light(64, 78, -1.25, 1.3); light(64, 78, -4.05, 1);
  // forward: bunks above, weapon store below, laid out on racks
  deck(78, 90.5, -1.1, 3.7); deck(78, 90.5, -5.4, 3.7); for (let i = 0; i < 5; i++) for (const y of [-0.75, -0.1]) { k.box(78.7 + i * 2.25, 80.6 + i * 2.25, y, y + 0.08, 1.1, 2.0, '#9aa19b'); k.box(78.75 + i * 2.25, 80.55 + i * 2.25, y + 0.08, y + 0.2, 1.15, 1.95, '#d7d24a', { b: 0.04 }); } for (const y of [-4.75, -3.6]) for (const z of [0.7, 1.55, 2.4]) { k.cyl([79.4, y, z], [84.6, y, z], 0.265, 0.265, ['#23282b', '#3e6f55', '#23282b'][Math.round(z * 1.2) % 3], { seg: 16, r: 0.4 }); k.cyl([84.6, y, z], [84.95, y, z], 0.265, 0.12, '#b03a2e', { seg: 16 }); for (const x of [80.2, 82, 83.8]) k.box(x - 0.08, x + 0.08, y - 0.36, y - 0.2, 0.2, 2.75, '#c9cdc9'); } for (const x of [80.2, 82, 83.8]) k.box(x - 0.08, x + 0.08, -5.4, -3, 0.12, 0.28, '#c9cdc9'); for (const y of [-3.35, -4.35]) k.cyl([86.5, y, 1.2], [93.5, y, 1.35], 0.36, 0.36, '#a9b1b5', { seg: 18, ...met }); light(78, 90, 0.55, 0.9); light(78, 90, -1.25, 1.2);
  // bow: ballast and the round sonar array
  k.cyl([94.4, -4.6, 0.05], [94.4, -2.2, 0.05], 1.9, 1.9, '#3f6d8c', { seg: 28, r: 0.4 }); for (let i = 0; i < 15; i++) { const w = (i / 14) * Math.PI; k.box(94.4 + Math.cos(w) * 1.92 - 0.06, 94.4 + Math.cos(w) * 1.92 + 0.06, -4.5, -2.3, Math.sin(w) * 1.92 - 0.02, Math.sin(w) * 1.92 + 0.06, '#8fc0dd'); }
  return [k, { rays: 90, depth: 3, sky: () => 0.5 }];
}

const all = { cdg_cut, cdg_bridge, cdg_hangar, mistral_cut, mistral_bridge, mistral_dock, suffren_cut, suffren_room };
export { hull, Cut, frames, lampStrip, truck, craft, screen, seat, rack, cabin, mess, galley, ward, theatre, ops, store, shop, tanks, turbine, gear, diesel, eng, met, RED, YEL, DARK, BLK, CUT, STEEL, ORG, WOOD, WHITE };
export async function run(all, want) { for (const n of want.length ? want : Object.keys(all)) { const [k, o] = await all[n](); if (process.env.FAST) o.rays = 36; const b = bake(k, { ...o, name: n }); const p = await save(b, io, `${OUT}/${n}.glb`); console.log(n, 'saved,', p, 'points'); } }
if (process.argv[1].endsWith('inside.mjs')) await run(all, want);
