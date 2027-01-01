// Hull numbers and ship names in the Italian Navy's own lettering (after photos of P436, P432, F597 and D554).
// The bar digits of the models are hidden and the number of the chosen ship is painted on the hull. Places: geo/numbers.json.
(() => {
  const N = window.FRN = { on: {}, add, upd }; let D = null;
  // strokes in a box one wide and one high; [x, y, r] = corner with radius r
  const r = 0.3, O = [[0.5, 1], [1, 1, r], [1, 0, r], [0, 0, r], [0, 1, r], [0.5, 1]];
  const G = {
    0: [O], 1: [[[0.25, 0.78], [0.62, 1], [0.62, 0]]], 2: [[[0, 0.8], [0, 1, r], [1, 1, r], [1, 0.62, 0.12], [0, 0], [1, 0]]], 3: [[[0.05, 1], [1, 1], [0.45, 0.57], [1, 0.57, r], [1, 0, r], [0, 0]]],
    4: [[[0.78, 0], [0.78, 1], [0, 0.2], [1.02, 0.2]]], 5: [[[0.95, 1], [0.05, 1], [0.05, 0.57], [1, 0.57, r], [1, 0, r], [0, 0]]], 6: [[[0.95, 1], [0, 1, r], [0, 0, r], [1, 0, r], [1, 0.57, r], [0, 0.57]]],
    7: [[[0, 1], [1, 1], [0.32, 0]]], 8: [[[0.5, 0.54], [1, 0.54, 0.2], [1, 1, r], [0, 1, r], [0, 0.54, 0.2], [0.5, 0.54]], [[0.5, 0.54], [1, 0.54, 0.2], [1, 0, r], [0, 0, r], [0, 0.54, 0.2], [0.5, 0.54]]], 9: [[[0.05, 0], [1, 0, r], [1, 1, r], [0, 1, r], [0, 0.43, r], [1, 0.43]]],
    A: [[[0, 0], [0.5, 1], [1, 0]], [[0.17, 0.32], [0.83, 0.32]]], B: [[[0, 0.52], [0, 1], [0.9, 1, r], [0.9, 0.52, r], [0, 0.52], [0, 0], [1, 0, r], [1, 0.52, r], [0.5, 0.52]]], C: [[[1, 0.82], [1, 1, r], [0, 1, r], [0, 0, r], [1, 0, r], [1, 0.18]]], D: [[[0, 0.5], [0, 1], [1, 1, r], [1, 0, r], [0, 0], [0, 0.5]]],
    E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.53], [0.85, 0.53]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.5], [0.85, 0.5]]], G: [[[1, 0.82], [1, 1, r], [0, 1, r], [0, 0, r], [1, 0, r], [1, 0.45], [0.55, 0.45]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.52], [1, 0.52]]], I: [[[0, 0], [0, 1]]], J: [[[1, 1], [1, 0, r], [0, 0, r], [0, 0.2]]],
    K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.42]], [[0.32, 0.6], [1, 0]]], L: [[[0, 1], [0, 0], [1, 0]]], M: [[[0, 0], [0, 1], [0.5, 0.35], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [O], P: [[[0, 0], [0, 1], [1, 1, 0.24], [1, 0.42, 0.24], [0, 0.42]]], Q: [O, [[0.6, 0.25], [1.05, -0.05]]],
    R: [[[0, 0], [0, 1], [1, 1, 0.24], [1, 0.46, 0.24], [0, 0.46]], [[0.5, 0.46], [1, 0]]], S: [[[1, 0.84], [1, 1, r], [0, 1, r], [0, 0.53, r], [1, 0.53, r], [1, 0, r], [0, 0, r], [0, 0.16]]], T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], U: [[[0, 1], [0, 0, r], [1, 0, r], [1, 1]]], V: [[[0, 1], [0.5, 0], [1, 1]]], W: [[[0, 1], [0.25, 0], [0.5, 0.7], [0.75, 0], [1, 1]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]], Y: [[[0, 1], [0.5, 0.5], [1, 1]], [[0.5, 0.5], [0.5, 0]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]],
  };
  // a text of height 1 as lines of points; gap: space after the class letter, tw: width of the pen
  function text(t, gap, tw) {
    const W = 0.55, out = []; let x = tw / 2; t = t.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    [...t].forEach((c, i) => {
      if (!G[c]) { x += 0.42; return; }
      const w = c === "I" ? 0 : c === "1" ? W * 0.72 : c === "M" || c === "W" ? W * 1.2 : W, h = 1 - tw;
      for (const l of G[c]) {
        const P = l.map((p) => [x + p[0] * w, tw / 2 + p[1] * h, (p[2] || 0)]), q = [];
        P.forEach((p, k) => {
          const a = P[k - 1], b = P[k + 1];
          if (!p[2] || !a || !b) return q.push([p[0], p[1]]);
          const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(p[2], la * 0.5, lb * 0.5), A = [p[0] + ((a[0] - p[0]) / la) * d, p[1] + ((a[1] - p[1]) / la) * d], B = [p[0] + ((b[0] - p[0]) / lb) * d, p[1] + ((b[1] - p[1]) / lb) * d];
          for (let j = 0; j <= 6; j++) { const s = j / 6, u = 1 - s; q.push([u * u * A[0] + 2 * u * s * p[0] + s * s * B[0], u * u * A[1] + 2 * u * s * p[1] + s * s * B[1]]); }
        });
        // drop doubles and cut long strokes so that they follow the hull
        const z = [q[0]]; for (const p of q.slice(1)) { const o = z.at(-1), L = Math.hypot(p[0] - o[0], p[1] - o[1]); if (L < 1e-4) continue; const n = Math.ceil(L / 0.07); for (let j = 1; j <= n; j++) z.push([o[0] + ((p[0] - o[0]) * j) / n, o[1] + ((p[1] - o[1]) * j) / n]); }
        out.push(z);
      }
      x += w + tw + (i === 0 && /^[A-Z]\d/.test(t) ? gap : 0.17);
    });
    return { l: out, w: x - 0.17 - tw / 2 };
  }
  function band(l, tw, put) { // a pen line with sharp joins
    const n = l.length, loop = Math.hypot(l[0][0] - l[n - 1][0], l[0][1] - l[n - 1][1]) < 1e-3, e = [];
    for (let i = 0; i < n; i++) {
      const p = l[i], a = l[i - 1] || (loop ? l[n - 2] : null), b = l[i + 1] || (loop ? l[1] : null), d = (u, v) => { const k = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[0] - u[0]) / k, (v[1] - u[1]) / k]; }, A = a && d(a, p), B = b && d(p, b), f = A || B, g = B || A;
      let m = [-(f[1] + g[1]), f[0] + g[0]]; const k = Math.hypot(...m) || 1; m = [m[0] / k, m[1] / k]; const c = Math.max(0.68, m[0] * -g[1] + m[1] * g[0]), s = tw / 2 / c;
      e.push([p[0] + m[0] * s, p[1] + m[1] * s], [p[0] - m[0] * s, p[1] - m[1] * s]);
    }
    for (let i = 0; i < n - 1; i++) put(e[2 * i], e[2 * i + 1], e[2 * i + 3], e[2 * i + 2]);
  }
  function hide(s, R) { // take the old letters out of the lettering mesh
    const T = fr.T, v = new T.Vector3(), M = new T.Matrix4(), inv = s.root.matrixWorld.clone().invert(); let mat = null;
    s.root.traverse((m) => {
      if (!m.isMesh || m.userData.src?.name !== "Markings") return;
      const rows = R.r.filter((q) => (m.name + "/" + (m.parent?.name || "")).includes(q.n)); if (!rows.length || !m.geometry.index) return;
      mat ??= m; M.multiplyMatrices(inv, m.matrixWorld);
      const P = m.geometry.attributes.position, I = m.geometry.index, n = P.count, inb = new Int8Array(n).fill(-1);
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); inb[i] = rows.findIndex(({ b }) => v.x >= b[0] && v.y >= b[1] && v.z >= b[2] && v.x <= b[3] && v.y <= b[4] && v.z <= b[5]); }
      const k = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (inb[a] < 0 || inb[a] !== inb[b] || inb[a] !== inb[c]) k.push(a, b, c); }
      m.geometry.setIndex(k);
    });
    return mat;
  }
  function paint(s, no, name) {
    const o = N.on[s.id], T = fr.T, p = [], nr = [], uv = [];
    for (const R of o.R.r) {
      const dk = R.k === "d", st = R.k === "s" || R.k === "u", nm = R.k === "t" || R.k === "u", t = nm ? name : no; if (!t) continue;
      const tw = nm ? 0.14 : 0.115, X = text(t, R.g, tw); let h = R.h; const lim = R.w * (nm ? 1.35 : R.k === "n" ? 1.15 : 1); if (X.w * h > lim) h = lim / X.w;
      const y0 = R.y + (R.h - h) / 2, dir = st ? 1 : R.s, nx = dk ? 0 : R.d.length / 10;
      const at = (a, b) => {
        if (dk) return [y0 + b * h, R.d + 0.012, R.c + (a - X.w / 2) * h]; // letter space to the ship: along the hull, up, and out to the plating
        const u = R.c + dir * (a - X.w / 2) * h, y = y0 + b * h, i = Math.min(nx - 1.001, Math.max(0, ((u - R.x[0]) / (R.x[1] - R.x[0])) * (nx - 1))), j = Math.min(8.999, Math.max(0, ((y - R.y + 0.05 * R.h) / (1.1 * R.h)) * 9)), i0 = i | 0, j0 = j | 0, q = (I, J) => R.d[J * nx + I], z = (q(i0, j0) * (1 - i + i0) + q(i0 + 1, j0) * (i - i0)) * (1 - j + j0) + (q(i0, j0 + 1) * (1 - i + i0) + q(i0 + 1, j0 + 1) * (i - i0)) * (j - j0) + R.s * 0.045;
        return st ? [z, y, u] : [u, y, z];
      };
      const c = dk ? o.R.white : nm ? o.R.dark : o.R.red, e = new T.Vector3(), f = new T.Vector3(), g = new T.Vector3();
      for (const l of X.l) band(l, tw, (A, B, C, E) => {
        const Q = [A, B, C, E].map((q) => at(q[0], q[1])); e.fromArray(Q[1]).sub(g.fromArray(Q[0])); f.fromArray(Q[2]).sub(g.fromArray(Q[0])); e.cross(f); if (e.lengthSq() < 1e-12) return; e.normalize();
        const out = (dk ? e.y : st ? e.x : e.z) * R.s > 0; if (!out) e.negate();
        for (const k of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { p.push(...Q[k]); nr.push(e.x, e.y, e.z); uv.push(...c); }
      });
    }
    const g = new T.BufferGeometry(); for (const [k, a, n] of [["position", p, 3], ["normal", nr, 3], ["uv", uv, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n));
    if (o.m) { o.m.geometry.dispose(); o.m.geometry = g; return; }
    const m = o.m = new T.Mesh(g, o.src.material); m.name = "Painted_Number"; m.userData = { ...o.src.userData }; m.castShadow = false; m.receiveShadow = true; m.renderOrder = o.src.renderOrder; m.layers.mask = o.src.layers.mask;
    s.root.add(m); s.meshes.push(m);
  }
  function who(s) { const h = fr.st.hull && fr.HK[fr.st.hull], d = fr.data[s.id]; return h && h.id === s.id ? h : { n: d.n, no: d.no }; }
  function add(s) {
    if (!window.fr?.by || !D || !D[s.id] || (N.on[s.id]?.root === s.root)) return;
    const w = s.root.matrixWorld.clone(); s.root.updateMatrixWorld(true); const src = hide(s, D[s.id]); s.root.matrixWorld.copy(w); if (!src) return;
    N.on[s.id] = { root: s.root, R: D[s.id], src }; upd(s.id);
  }
  function upd(id) {
    if (!D || !window.fr) return;
    for (const k in N.on) {
      const s = fr.by[k], o = N.on[k]; if (!s || s.root !== o.root) { if (!s) delete N.on[k]; continue; }
      if (id && id !== k) continue; const h = who(s), d = fr.data[k], no = (h.no || d.no).replace(/^M(?=\d)/, "").replace(/\s/g, ""), key = no + h.n; if (o.key === key) continue; o.key = key; paint(s, no, h.n);
    }
  }
  N.has = (id) => !!D?.[id];
  const v = document.currentScript?.src.match(/v=(\w+)/)?.[1];
  fetch("geo/numbers.json" + (v ? "?v=" + v : "")).then((q) => q.json()).then((d) => { D = d; const go = () => { if (!window.fr?.by) return setTimeout(go, 60); Object.values(fr.by).forEach(add);
    const no = new URLSearchParams((window.HASH0 || location.hash).slice(1)).get("hull"), k = no && Object.keys(fr.HK).find((k) => fr.HK[k].no === no && fr.HK[k].id === fr.st.id); if (k) fr.st.hull = k; // #ship=ppa_full&hull=P436 opens a sister ship
    fr.ui?.(); }; go(); }).catch(() => {});
})();
