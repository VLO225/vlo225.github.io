// Small modelling kit for the inside of the ships: shapes in metres, light baked into the vertices.
// x runs from the stern to the bow, y is up from the waterline, z is starboard.
import * as T from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {Document} from '@gltf-transform/core';
import {EXTMeshoptCompression, KHRMeshQuantization} from '@gltf-transform/extensions';
import {quantize, reorder, weld} from '@gltf-transform/functions';
import {MeshoptEncoder} from 'meshoptimizer';

const V = (x, y, z) => new T.Vector3(x, y, z);
const lin = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
export const TILE = 4; // the screens share one picture of 4 x 4 tiles, drawn by the page

export class Kit {
  constructor({ res = 0.5, flip = 1 } = {}) { this.res = res; this.flip = flip; this.t = []; this.m = new T.Matrix4(); this.cur = 'main'; }
  group(n) { this.cur = n; return this; }
  at(x, y, z, ry, fn, rz = 0, rx = 0) {
    const old = this.m.clone();
    this.m.multiply(new T.Matrix4().makeTranslation(x, y, z)).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')));
    fn(this); this.m.copy(old); return this;
  }
  // o: {m: P paint, S screen, L lamp, G glass, B panel with buttons, r roughness, k metal, tile, e lamp strength, res}
  tri(a, b, c, col, o = {}, uv) {
    const M = this.m, p = [a, b, c].map((q) => q.clone().applyMatrix4(M));
    if (this.flip < 0) { p.forEach((q) => (q.z *= -1)); [p[1], p[2]] = [p[2], p[1]]; if (uv) uv = [uv[0], uv[2], uv[1]]; }
    const res = o.res || this.res, st = [[p, uv]], g = this.cur, rgb = Array.isArray(col) ? col : lin(col);
    while (st.length) {
      const [q, w] = st.pop(), d = [0, 1, 2].map((i) => q[i].distanceTo(q[(i + 1) % 3])), i = d.indexOf(Math.max(...d));
      if (d[i] > res * 1.45 && o.m !== 'S' && o.m !== 'L' && o.m !== 'G' && this.t.length + st.length < 9e5) {
        const j = (i + 1) % 3, k = (i + 2) % 3, m = q[i].clone().lerp(q[j], 0.5), um = w && [(w[i][0] + w[j][0]) / 2, (w[i][1] + w[j][1]) / 2];
        st.push([[q[i], m, q[k]], w && [w[i], um, w[k]]], [[m, q[j], q[k]], w && [um, w[j], w[k]]]);
      } else this.t.push({ p: q, uv: w, c: rgb, o, g });
    }
  }
  quad(a, b, c, d, col, o = {}) {
    let uv;
    if (o.tile != null) { const u = (o.tile % TILE) / TILE, v = Math.floor(o.tile / TILE) / TILE, s = 1 / TILE, e = 0.004; uv = [[u + e, v + s - e], [u + s - e, v + s - e], [u + s - e, v + e], [u + e, v + e]]; }
    this.tri(a, b, c, col, o, uv && [uv[0], uv[1], uv[2]]); this.tri(a, c, d, col, o, uv && [uv[0], uv[2], uv[3]]);
  }
  // box by corners, with an optional bevel. skip: string of sides to leave out (x X y Y z Z = low/high)
  box(x0, x1, y0, y1, z0, z1, col, o = {}) {
    const b = Math.min(o.b || 0, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01), sk = o.skip || '';
    const P = (i, j, k, ax) => V(i ? x1 - (ax === 0 ? 0 : b) : x0 + (ax === 0 ? 0 : b), j ? y1 - (ax === 1 ? 0 : b) : y0 + (ax === 1 ? 0 : b), k ? z1 - (ax === 2 ? 0 : b) : z0 + (ax === 2 ? 0 : b));
    if (!sk.includes('X')) this.quad(P(1, 0, 1, 0), P(1, 0, 0, 0), P(1, 1, 0, 0), P(1, 1, 1, 0), col, o);
    if (!sk.includes('x')) this.quad(P(0, 0, 0, 0), P(0, 0, 1, 0), P(0, 1, 1, 0), P(0, 1, 0, 0), col, o);
    if (!sk.includes('Y')) this.quad(P(0, 1, 1, 1), P(1, 1, 1, 1), P(1, 1, 0, 1), P(0, 1, 0, 1), col, o);
    if (!sk.includes('y')) this.quad(P(0, 0, 0, 1), P(1, 0, 0, 1), P(1, 0, 1, 1), P(0, 0, 1, 1), col, o);
    if (!sk.includes('Z')) this.quad(P(0, 0, 1, 2), P(1, 0, 1, 2), P(1, 1, 1, 2), P(0, 1, 1, 2), col, o);
    if (!sk.includes('z')) this.quad(P(1, 0, 0, 2), P(0, 0, 0, 2), P(0, 1, 0, 2), P(1, 1, 0, 2), col, o);
    if (b) {
      const out = V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), f = (...q) => { const n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])), c = q[0].clone().add(q[2]).multiplyScalar(0.5).sub(out); if (n.dot(c) < 0) q.reverse(); q.length === 3 ? this.tri(...q, col, o) : this.quad(...q, col, o); };
      for (const j of [0, 1]) for (const k of [0, 1]) f(P(0, j, k, 1), P(1, j, k, 1), P(1, j, k, 2), P(0, j, k, 2));
      for (const i of [0, 1]) for (const k of [0, 1]) f(P(i, 0, k, 0), P(i, 1, k, 0), P(i, 1, k, 2), P(i, 0, k, 2));
      for (const i of [0, 1]) for (const j of [0, 1]) f(P(i, j, 0, 0), P(i, j, 1, 0), P(i, j, 1, 1), P(i, j, 0, 1));
      for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) f(P(i, j, k, 0), P(i, j, k, 1), P(i, j, k, 2));
    }
    return this;
  }
  // box around a centre on the floor
  bx(x, y, z, w, h, d, col, o) { return this.box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, col, o); }
  cyl(a, b, r, r2, col, o = {}) {
    a = V(...a); b = V(...b); const n = o.seg || 14, ax = b.clone().sub(a).normalize(), u = Math.abs(ax.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), s = u.clone().cross(ax).normalize(), t = ax.clone().cross(s);
    const c = (q, R, i) => { const w = (i / n) * Math.PI * 2; return q.clone().addScaledVector(s, Math.cos(w) * R).addScaledVector(t, Math.sin(w) * R); };
    const oo = { ...o, sm: 1 };
    for (let i = 0; i < n; i++) {
      this.quad(c(a, r, i), c(a, r, i + 1), c(b, r2, i + 1), c(b, r2, i), col, oo);
      if (!o.open) { this.tri(a, c(a, r, i + 1), c(a, r, i), col, o); this.tri(b, c(b, r2, i), c(b, r2, i + 1), col, o); }
    }
    return this;
  }
  // round tank along an axis with domed ends
  tank(a, b, r, col, o = {}) {
    const A = V(...a), B = V(...b), ax = B.clone().sub(A).normalize(), k = r * 0.55, f = (q) => q.toArray();
    const st = [[0, 1], [0.45, 0.89], [0.8, 0.6], [1, 0.05]]; let pa = a, pb = b, ra = r;
    this.cyl(a, b, r, r, col, { ...o, open: 1 });
    for (let i = 1; i < 4; i++) { const na = f(A.clone().addScaledVector(ax, -k * st[i][0])), nb = f(B.clone().addScaledVector(ax, k * st[i][0])), rn = r * st[i][1]; this.cyl(na, pa, rn, ra, col, { ...o, open: 1 }); this.cyl(pb, nb, ra, rn, col, { ...o, open: 1 }); pa = na; pb = nb; ra = rn; }
    return this;
  }
  tor(R, r, col, o = {}) { // ring in the local yz plane
    const n = o.seg || 24, P = (i) => { const w = (i / n) * Math.PI * 2; return [0, Math.cos(w) * R, Math.sin(w) * R]; };
    for (let i = 0; i < n; i++) this.cyl(P(i), P(i + 1), r, r, col, { seg: 7, open: 1, ...o, seg: 7 }); return this;
  }
  pipe(pts, r, col, o = {}) { for (let i = 1; i < pts.length; i++) this.cyl(pts[i - 1], pts[i], r, r, col, { seg: 8, open: 1, ...o }); return this; }
  // outline in the xy plane pushed along z
  ext(pts, z0, z1, col, o = {}) {
    const A = T.ShapeUtils.area(pts.map((p) => new T.Vector2(...p))); if (A < 0) pts = [...pts].reverse();
    const q = pts.map((p) => new T.Vector2(...p)), f = T.ShapeUtils.triangulateShape(q, []), g = (i, z) => V(pts[i][0], pts[i][1], z);
    if (!(o.skip || '').includes('Z')) f.forEach((t) => this.tri(g(t[0], z1), g(t[1], z1), g(t[2], z1), o.edge || col, o));
    if (!(o.skip || '').includes('z')) f.forEach((t) => this.tri(g(t[0], z0), g(t[2], z0), g(t[1], z0), o.edge || col, o));
    pts.forEach((_, i) => { const j = (i + 1) % pts.length; if (o.no?.includes(i)) return; this.quad(g(i, z0), g(j, z0), g(j, z1), g(i, z1), col, o); }); return this;
  }
  // outline in the xz plane, seen from above (up=1) or below
  flat(pts, y, up, col, o = {}) {
    let q = pts.map((p) => new T.Vector2(...p)); if (T.ShapeUtils.area(q) < 0) { q.reverse(); }
    T.ShapeUtils.triangulateShape(q, []).forEach((t) => { const p = t.map((i) => V(q[i].x, y, q[i].y)); up > 0 ? this.tri(p[0], p[2], p[1], col, o) : this.tri(p[0], p[1], p[2], col, o); }); return this;
  }
  // wall from a to b in plan with window holes; the room is on the left when walking from a to b if side=1
  wall(a, b, y0, y1, col, { wins = [], wy = [0, 0], depth = 0.16, frame, side = 1, ...o } = {}) {
    const A = V(a[0], 0, a[1]), B = V(b[0], 0, b[1]), L = A.distanceTo(B), d = B.clone().sub(A).normalize(), n = V(d.z, 0, -d.x).multiplyScalar(side), P = (t, y, k = 0) => A.clone().addScaledVector(d, t).addScaledVector(n, -k).setY(y);
    const f = (p, q, r, s, c = col, oo = o) => { const nn = q.clone().sub(p).cross(r.clone().sub(p)); return nn.dot(n) < 0 ? this.quad(s, r, q, p, c, oo) : this.quad(p, q, r, s, c, oo); };
    if (!wins.length) return f(P(0, y0), P(L, y0), P(L, y1), P(0, y1));
    const fr = frame || col; f(P(0, y0), P(L, y0), P(L, wy[0]), P(0, wy[0])); f(P(0, wy[1]), P(L, wy[1]), P(L, y1), P(0, y1), fr);
    let t = 0; for (const [u, v] of [...wins, [L, L]]) { if (u - t > 0.005) f(P(t, wy[0]), P(u, wy[0]), P(u, wy[1]), P(t, wy[1]), fr); t = v; }
    for (const [u, v] of wins) {
      const M = P((u + v) / 2, (wy[0] + wy[1]) / 2, depth / 2), R = (p, q, r, s) => { const nn = q.clone().sub(p).cross(r.clone().sub(p)), c = p.clone().add(r).multiplyScalar(0.5); nn.dot(M.clone().sub(c)) < 0 ? this.quad(s, r, q, p, fr, o) : this.quad(p, q, r, s, fr, o); };
      R(P(u, wy[0]), P(v, wy[0]), P(v, wy[0], depth), P(u, wy[0], depth)); R(P(u, wy[1]), P(v, wy[1]), P(v, wy[1], depth), P(u, wy[1], depth));
      R(P(u, wy[0]), P(u, wy[1]), P(u, wy[1], depth), P(u, wy[0], depth)); R(P(v, wy[0]), P(v, wy[1]), P(v, wy[1], depth), P(v, wy[0], depth));
      const c = 0.055, k = 0.02, bar = (p0, p1, q0, q1) => f(P(p0, q0, -k), P(p1, q0, -k), P(p1, q1, -k), P(p0, q1, -k), fr, { ...o, r: 0.4 }); // rubber frame
      bar(u - c, v + c, wy[0] - c, wy[0]); bar(u - c, v + c, wy[1], wy[1] + c); bar(u - c, u, wy[0], wy[1]); bar(v, v + c, wy[0], wy[1]);
      const g0 = P(u, wy[0], depth * 0.7), g1 = P(v, wy[1], depth * 0.7); this.quad(g0, V(g1.x, g0.y, g1.z), g1, V(g0.x, g1.y, g0.z), '#ffffff', { m: 'G' });
    }
    return this;
  }
}

// light: rays that leave through an opening collect sky, rays that hit a lamp collect lamp light
export function bake(kit, { rays = 96, depth = 4, sky = (d) => (d.y > 0 ? 1 : 0.32), name = '' } = {}) {
  const t0 = Date.now(), tr = kit.t, P = [], src = [];
  for (const t of tr) if (t.o.m !== 'G' && !t.o.ghost) { t.p.forEach((p) => P.push(p.x, p.y, p.z)); src.push(t); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const bvh = new MeshBVH(g, { indirect: true });
  const nf = src.map((t) => t.p[1].clone().sub(t.p[0]).cross(t.p[2].clone().sub(t.p[0])).normalize()), lum = src.map((t) => Math.min(0.85, t.c[0] * 0.3 + t.c[1] * 0.59 + t.c[2] * 0.11));
  // merge corners that share place, colour and direction
  const key = new Map(), v = [], smooth = new Map();
  for (const t of tr) { t.n = t.p[1].clone().sub(t.p[0]).cross(t.p[2].clone().sub(t.p[0])); t.a = t.n.length(); t.n.normalize(); if (t.o.sm) t.p.forEach((p) => { const k = p.toArray().map((x) => x.toFixed(3)).join() + t.c.map((x) => x.toFixed(3)); (smooth.get(k) || smooth.set(k, []).get(k)).push(t.n); }); }
  const idx = {};
  for (const t of tr) {
    if (t.a < 1e-9) continue; const mat = t.o.m || 'P', G = (idx[t.g] ??= {}), I = (G[mat] ??= []), cen = t.p[0].clone().add(t.p[1]).add(t.p[2]).divideScalar(3);
    t.p.forEach((p, i) => {
      let n = t.n; const pk = p.toArray().map((x) => x.toFixed(3)).join();
      if (t.o.sm) { n = V(0, 0, 0); smooth.get(pk + t.c.map((x) => x.toFixed(3))).forEach((q) => q.dot(t.n) > 0.55 && n.add(q)); n.normalize(); }
      const k = [t.g, mat, pk, n.toArray().map((x) => x.toFixed(2)), t.c.map((x) => x.toFixed(3)), t.uv ? t.uv[i].map((x) => x.toFixed(4)) : '', t.o.r, t.o.k, t.o.e].join('|');
      let q = key.get(k); if (q == null) { q = v.length; key.set(k, q); v.push({ p, n, c: t.c, o: t.o, uv: t.uv?.[i], cen: cen.clone(), m: mat }); } I.push(q); (t.vi ??= []).push(q);
    });
  }
  // vertices with a safe place to start rays from: corners buried in another part move towards the middle of their face
  const ray = new T.Ray(), d = V(), o = V(), tv = V(), bc = V(); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), N = v.length;
  const dir = (n, r1 = rnd(), r2 = rnd()) => { const u = r1 * 2 - 1, w = r2 * Math.PI * 2, s = Math.sqrt(1 - u * u); return d.set(s * Math.cos(w), u, s * Math.sin(w)).add(n).normalize(); };
  const cast = (from, to, far = Infinity) => { ray.origin.copy(from); ray.direction.copy(to); return bvh.raycastFirst(ray, T.DoubleSide, 0, far); };
  const paint = v.map((q) => !'SLG'.includes(q.m)), st = v.map((q, i) => {
    if (!paint[i]) return null; let best, bb = 99;
    for (const f of [0.05, 0.3, 0.65]) { const s = q.p.clone().lerp(q.cen, f).addScaledVector(q.n, 0.012); let bad = 0; for (let r = 0; r < 10; r++) { const h = cast(s, dir(q.n)); if (h && nf[h.faceIndex].dot(d) > 0.02) bad++; } if (bad < bb) { bb = bad; best = s; } if (bad < 3) break; } return best;
  });
  // direct light: every lamp and window is sampled on purpose
  const src2 = []; for (const t of tr) if (t.o.m === 'L' || t.o.m === 'G') src2.push({ t, sky: t.o.m === 'G', e: t.o.m === 'G' ? 1 : (t.o.e || 1) * 6, a: t.a / 2, c: t.p[0].clone().add(t.p[1]).add(t.p[2]).divideScalar(3), n: t.n });
  const hasG = src2.some((q) => q.sky), Ds = new Float32Array(N), Dl = new Float32Array(N);
  for (let i = 0; i < N; i++) if (paint[i]) {
    const s = st[i], n = v[i].n, c = [];
    for (const L of src2) { tv.copy(L.c).sub(s); const r2 = Math.max(tv.lengthSq(), 0.05), r = Math.sqrt(r2), cs = Math.max(0, tv.dot(n) / r + (r < 1.2 ? 0.1 : 0)), cl = L.sky ? Math.abs(tv.dot(L.n)) / r : Math.max(0, -tv.dot(L.n) / r); if (cs * cl > 0) c.push([(L.a * cs * cl) / (Math.PI * (r2 + L.a * 0.3)) * L.e, L]); }
    c.sort((x, y) => y[0] - x[0]);
    for (const wS of [true, false]) { let sum = 0, vis = 0, tot = 0; const l = c.filter((x) => x[1].sky === wS); l.forEach((x) => (sum += x[0]));
      for (const [g, L] of l.slice(0, 9)) { let k = 0; const M = 3; for (let j = 0; j < M; j++) { let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } tv.copy(L.t.p[0]).addScaledVector(L.t.p[1], a).addScaledVector(L.t.p[2], b).addScaledVector(L.t.p[0], -a - b).sub(s); const len = tv.length(); tv.divideScalar(len); const h = cast(s, tv, len - 0.03); if (!h || src[h.faceIndex].o.m === 'L') k += wS ? sky(tv, s) : 1; } vis += (g * k) / M; tot += g; }
      if (tot) (wS ? Ds : Dl)[i] = (vis / tot) * sum; }
  }
  // light that has bounced: gather it from the corners of the faces that are hit, a few passes over
  const tri = src.map((t) => t.vi), nb = Array.from({ length: N }, () => []); for (const t of tr) if (t.vi) for (let i = 0; i < 3; i++) nb[t.vi[i]].push(t.vi[(i + 1) % 3], t.vi[(i + 2) % 3]);
  let Is = new Float32Array(N), Il = new Float32Array(N); const R = Math.round(rays / (depth - 1));
  const calm = (A) => { const B = new Float32Array(N); for (let i = 0; i < N; i++) { let s = A[i] * 2, w = 2; for (const j of nb[i]) if (v[j].n.dot(v[i].n) > 0.8) { s += A[j]; w++; } B[i] = s / w; } return B; };
  for (let pass = 1; pass < depth; pass++) {
    const S2 = new Float32Array(N), L2 = new Float32Array(N), A = calm(Ds), B = calm(Dl);
    for (let i = 0; i < N; i++) if (paint[i]) { let S = 0, L = 0; const r0 = rnd(), r1 = rnd();
      for (let r = 0; r < R; r++) { dir(v[i].n, ((r + 0.5) / R + r0) % 1, (r * 0.61803 + r1) % 1); const h = cast(st[i], d);
        if (!h) { if (!hasG) S += sky(d, st[i]); continue; } const j = h.faceIndex, f = src[j], M = f.o.m; if (M === 'L') continue; if (M === 'S') { L += 0.4; continue; }
        const t = tri[j]; if (!t) continue; T.Triangle.getBarycoord(h.point, f.p[0], f.p[1], f.p[2], bc); const k = lum[j], g = (X, Y) => (X[t[0]] + Y[t[0]]) * bc.x + (X[t[1]] + Y[t[1]]) * bc.y + (X[t[2]] + Y[t[2]]) * bc.z; S += k * g(A, Is); L += k * g(B, Il); }
      S2[i] = S / R; L2[i] = L / R; }
    Is = calm(calm(S2)); Il = calm(calm(L2));
  }
  const fs = calm(Ds), fl = calm(Dl); v.forEach((q, i) => { q.sky = fs[i] + Is[i]; q.lamp = fl[i] + Il[i]; });
  console.log(name, 'triangles', tr.length, 'points', v.length, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  return { v, idx };
}

export async function save({ v, idx }, io, file) {
  const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene(); let n = 0;
  for (const g in idx) for (const m in idx[g]) {
    const map = new Map(), use = []; const ix = idx[g][m].map((i) => { let q = map.get(i); if (q == null) { q = use.length; map.set(i, q); use.push(v[i]); } return q; });
    const acc = (type, arr, norm) => doc.createAccessor().setType(type).setArray(arr).setNormalized(!!norm).setBuffer(buf), b8 = (x) => Math.round(Math.min(1, Math.max(0, x)) * 255);
    const pr = doc.createPrimitive().setIndices(acc('SCALAR', use.length > 65535 ? new Uint32Array(ix) : new Uint16Array(ix))).setMaterial(doc.createMaterial(m))
      .setAttribute('POSITION', acc('VEC3', new Float32Array(use.flatMap((q) => q.p.toArray())))).setAttribute('NORMAL', acc('VEC3', new Float32Array(use.flatMap((q) => q.n.toArray()))));
    if (m !== 'G') pr.setAttribute('COLOR_0', acc('VEC4', new Uint8Array(use.flatMap((q) => [...q.c.map((x) => b8(Math.sqrt(x))), 255])), 1)) // square root, so that dark paint keeps its steps
      .setAttribute('_BAKE', acc('VEC4', new Uint8Array(use.flatMap((q) => [b8(Math.sqrt(q.sky / 2)), b8(Math.sqrt(q.lamp / 2)), b8(q.o.r ?? 0.6), b8(q.o.k ?? 0)])), 1));
    if (use[0].uv) pr.setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(use.flatMap((q) => q.uv || [0, 0]))));
    sc.addChild(doc.createNode(g + '_' + m).setMesh(doc.createMesh(g + '_' + m).addPrimitive(pr))); n += use.length;
  }
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, pattern: /^(POSITION|NORMAL|TEXCOORD)/ }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(file, doc); return n;
}
