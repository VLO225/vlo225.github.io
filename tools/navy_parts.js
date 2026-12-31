/* Moving parts shared by the French and Italian Navy pages: torpedo doors in the hull and folding landing gear.
   Loads before app.js. app.js calls gear(), weapons.js calls door(). By @VLO225 */
(() => {
  const P = (window.FRP = {}), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  // ---------------------------------------------------------------- landing gear
  // One mesh in the model. Its loose pieces are sorted into nose leg, left leg, right leg and doors, and each folds on its own hinge.
  const JET = {
    f35: { is: (b) => b.min.x < -2 && b.max.x > 4.6, nose: [4.12, 1.2, 1], main: [-1.18, 1.45, 1.5, 1, 0.75], top: 1.6 },
    rafale: { is: (b) => b.min.x < -2.3 && b.max.x < 3.8, nose: [2.98, 1.3, -1], main: [-1.6, 1.35, 1.0, 1, 0.55], top: 1.5 },
    ucav: { is: (b) => b.min.x > -0.9, nose: [4.24, 1.2, -1], main: [-0.02, 1.25, 1.35, 1, 0.3], top: 1.5 },
  };
  function split(gear) {
    const T = window.fr.T, V = T.Vector3; let m = null; gear.traverse((o) => { if (o.isMesh && !m) m = o; });
    if (!m) return null;
    m.updateMatrix(); const M = new T.Matrix4(); for (let o = m; o !== gear; o = o.parent) { o.updateMatrix(); M.premultiply(o.matrix); }
    const g = m.geometry, A = g.attributes.position, N = A.count, I = g.index.array, W = Array.from({ length: N }, (_, i) => new V().fromBufferAttribute(A, i).applyMatrix4(M));
    const box = new T.Box3().setFromPoints(W), jet = Object.values(JET).find((j) => j.is(box)); if (!jet) return null;
    const up = Int32Array.from({ length: N }, (_, i) => i), at = new Map(), f = (x) => { while (up[x] !== x) x = up[x] = up[up[x]]; return x; };
    W.forEach((p, i) => { const k = `${Math.round(p.x * 500)},${Math.round(p.y * 500)},${Math.round(p.z * 500)}`; at.has(k) ? (up[f(i)] = f(at.get(k))) : at.set(k, i); });
    for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); up[f(I[i + 1])] = a; up[f(I[i + 2])] = f(a); }
    const pcs = new Map(); W.forEach((p, i) => { const r = f(i); let c = pcs.get(r); if (!c) pcs.set(r, (c = { n: 0, b: new T.Box3(), t: [] })); c.n++; c.b.expandByPoint(p); });
    for (let i = 0; i < I.length; i += 3) pcs.get(f(I[i])).t.push(I[i], I[i + 1], I[i + 2]);
    const legs = new Map(), out = [];
    const add = (key, mk, t) => { let l = legs.get(key); if (!l) legs.set(key, (l = { ...mk(), t: [] })); l.t.push(...t); };
    for (const c of pcs.values()) {
      const q = c.b.getCenter(new V()), nose = q.x > 1.5, s = Math.sign(q.z) || 1;
      if (c.n <= 24) { // a door: hinged along its upper edge, closes towards the middle or outwards under the body
        const low = c.b.max.y < 1 && !nose, z = low ? s * Math.abs(s > 0 ? c.b.min.z : c.b.max.z) : s * Math.abs(s > 0 ? c.b.max.z : c.b.min.z);
        add(`d${q.x.toFixed(2)}${q.z.toFixed(2)}`, () => ({ door: 1, h: new V(q.x, c.b.max.y, z), rx: (low ? -1 : 1) * s * 1.5 }), c.t);
      } else if (nose) add("n", () => ({ h: new V(jet.nose[0], jet.nose[1], 0), rz: jet.nose[2] * 1.62, dz: 0 }), c.t);
      else add("m" + s, () => ({ h: new V(jet.main[0], jet.main[1], s * jet.main[2]), rz: jet.main[3] * 1.62, dz: -s * jet.main[4], rx0: s * 0.12 }), c.t);
    }
    for (const l of legs.values()) {
      const geo = new T.BufferGeometry(); for (const k in g.attributes) geo.setAttribute(k, g.attributes[k]); geo.setIndex(l.t);
      const o = new T.Mesh(geo, m.material), piv = new T.Group(); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.matrixAutoUpdate = false;
      o.matrix.makeTranslation(-l.h.x, -l.h.y, -l.h.z).multiply(M); piv.position.copy(l.h); piv.add(o); gear.add(piv); out.push({ ...l, piv });
    }
    m.visible = false; return out;
  }
  // v: 1 = down, 0 = up and hidden
  P.gear = (o, v) => {
    if (!o) return; v = Math.min(1, Math.max(0, v));
    const L = (o.userData.legs ??= split(o) || 0); if (!L) return o.scale.setScalar(Math.max(v, 0.001));
    o.visible = v > 0.012;
    const k = 1 - ss(0.28, 1, v), d = 1 - ss(0, 0.3, v);
    for (const l of L) {
      if (l.door) l.piv.rotation.x = l.rx * d;
      else { l.piv.rotation.set((l.rx0 || 0) * k, 0, l.rz * k); l.piv.position.z = l.h.z + l.dz * k; l.piv.visible = k < 0.999; }
    }
  };

  // ---------------------------------------------------------------- the F-35B's weapon bay: a real opening in the belly, two doors, white walls
  // sd: 1 starboard bay, -1 port bay. The jet looks along +x and its flat belly is 0.9 m up
  P.bay = (j, sd) => {
    const T = window.fr.T, V = (x, y, z) => new T.Vector3(x, y, z), x0 = -1.75, x1 = 1.85, z0 = 0.3, z1 = 1.08, y0 = 0.88, y1 = 1.62;
    const inv = { value: new T.Matrix4() }, on = { value: 0 }, lo = { value: V(x0, 0.5, sd > 0 ? z0 : -z1) }, hi = { value: V(x1, y1, sd > 0 ? z1 : -z0) }, old = [];
    j.traverse((o) => {
      if (!o.isMesh || /Gear/.test(o.name + o.parent.name) || o.parent.parent?.name === "Gear") return;
      const a = o.material, m = a.clone(); old.push([o, a]);
      m.onBeforeCompile = (sh, r) => {
        a.onBeforeCompile(sh, r); Object.assign(sh.uniforms, { bayI: inv, bayOn: on, bayA: lo, bayB: hi });
        sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vBay;uniform mat4 bayI;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nvBay=(bayI*modelMatrix*vec4(transformed,1.)).xyz;");
        sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec3 vBay;uniform float bayOn;uniform vec3 bayA,bayB;\nvoid main() {\nif(bayOn>.5&&all(greaterThan(vBay,bayA))&&all(lessThan(vBay,bayB)))discard;");
      };
      m.customProgramCacheKey = () => "bay" + a.customProgramCacheKey(); o.material = m;
    });
    const G = new T.Group(), std = (c, k = 0) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, side: T.DoubleSide, emissive: c, emissiveIntensity: k }), wall = std("#c9cdca", 0.22), skin = std("#4a5053", 0.06), L = x1 - x0, W = z1 - z0, H = y1 - y0, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
    const bx = (x, y, z, px, py, pz, m, to = G) => { const o = new T.Mesh(new T.BoxGeometry(x, y, z).translate(px, py, pz), m); o.frustumCulled = false; to.add(o); return o; };
    bx(L, 0.02, W, xm, y1, zm, wall); bx(L, H, 0.02, xm, y0 + H / 2, z0, wall); bx(L, H, 0.02, xm, y0 + H / 2, z1, wall); bx(0.02, H, W, x0, y0 + H / 2, zm, wall); bx(0.02, H, W, x1, y0 + H / 2, zm, wall);
    for (let i = 1; i < 5; i++) bx(0.05, 0.05, W, x0 + (L * i) / 5, y1 - 0.03, zm, skin);
    const doors = [[z0, 1], [z1, -1]].map(([z, d]) => { const g = new T.Group(); g.position.set(0, y0, z); bx(L, 0.025, W / 2, xm, 0, (d * W) / 4, skin, g); bx(L - 0.2, 0.012, W / 2 - 0.08, xm, 0.018, (d * W) / 4, wall, g); G.add(g); return [g, d]; });
    G.scale.z = sd; G.visible = false; j.add(G);
    return {
      open(k) { j.updateMatrixWorld(true); inv.value.copy(j.matrixWorld).invert(); on.value = k > 0.001 ? 1 : 0; G.visible = k > 0.001; doors.forEach(([g, d]) => (g.rotation.x = d * (d > 0 ? 1.62 : 2.3) * ss(0, 1, k))); },
      seat: () => V(-1.4, 1.27, sd * zm), // tail of the bomb while it hangs in the bay
      close() { old.forEach(([o, a]) => { o.material.dispose(); o.material = a; }); G.removeFromParent(); },
    };
  };

  // ---------------------------------------------------------------- a door in the ship's side with the torpedo tubes behind it
  // a: about where (metres from the stern, height, half breadth). sg: 1 starboard, -1 port. n: tubes on that side
  P.door = (s, a, sg, n, mk) => {
    const F = window.fr, T = F.T, V = (x, y, z) => new T.Vector3(x, y, z), inv = new T.Matrix4();
    s.root.updateMatrixWorld(true); inv.copy(s.root.matrixWorld).invert();
    const hit = []; s.root.traverse((o) => { if (o.isMesh && o.visible && !o.isInstancedMesh) hit.push(o); });
    const w = a[3] || (n === 1 ? 0.5 : 0.78), h = a[4] || (n === 3 ? 0.76 : 0.5), [skin, edge] = /french/.test(location.pathname) ? ["#818a8d", "#656e71"] : ["#989991", "#77796f"], R = new T.Raycaster(), dir = V(0, 0, -sg).transformDirection(s.root.matrixWorld);
    const face = (x, y) => { R.set(V(x, y, sg * (a[2] + 7)).applyMatrix4(s.root.matrixWorld), dir); R.near = 0; R.far = 14; const c = R.intersectObjects(hit, false).find((q) => q.face); return c ? Math.abs(c.point.clone().applyMatrix4(inv).z) : null; };
    const mid = (l) => { l = l.filter((v) => v !== null).sort((p, q) => p - q); return l.length ? l[l.length >> 1] : a[2]; };
    const hi = mid([-w, 0, w].map((x) => face(a[0] + x, a[1] + h))), lo = mid([-w, 0, w].map((x) => face(a[0] + x, a[1] - h))), zc = (hi + lo) / 2;
    const fore = mid([-h, 0, h].map((y) => face(a[0] + w, a[1] + y))), aft = mid([-h, 0, h].map((y) => face(a[0] - w, a[1] + y)));
    const tilt = Math.atan2(hi - lo, 2 * h), yaw = Math.atan2(fore - aft, 2 * w);
    const free = { ...s.own, uBox: { value: [V(0, 0, 0), V(0, 0, 0)] } }, mat = F.mat(P.mat ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: T.DoubleSide }), { own: free });
    const col = (g, c) => { g = g.index ? g.toNonIndexed() : g; const q = new T.Color(c), l = g.attributes.position.count, v = new Float32Array(l * 3); for (let i = 0; i < l; i++) v.set([q.r, q.g, q.b], i * 3); g.setAttribute("color", new T.BufferAttribute(v, 3)); return g; };
    const G = new T.Group(), put = (g, c, to = G) => { const o = new T.Mesh(col(g, c), mat); o.receiveShadow = true; o.frustumCulled = false; to.add(o); return o; };
    const bx = (x, y, z, px, py, pz) => new T.BoxGeometry(x, y, z).translate(px, py, pz);
    G.position.set(a[0], a[1], sg * zc); G.rotation.set(sg * tilt, -sg * yaw, 0, "YXZ"); G.scale.z = sg; s.root.add(G); // +z is outwards on both sides
    const D = 3.5, wall = "#7d868a";
    put(bx(2 * w, 0.04, D, 0, h, -D / 2), "#8b9498"); put(bx(2 * w, 0.04, D, 0, -h, -D / 2), "#4c5457"); put(bx(0.04, 2 * h, D, w, 0, -D / 2), wall); put(bx(0.04, 2 * h, D, -w, 0, -D / 2), wall); put(bx(2 * w, 2 * h, 0.04, 0, 0, -D), "#5b6467");
    for (const [x, y, p, q] of [[2 * w + 0.16, 0.08, 0, h + 0.04], [2 * w + 0.16, 0.08, 0, -h - 0.04], [0.08, 2 * h, w + 0.04, 0], [0.08, 2 * h, -w - 0.04, 0]]) put(bx(x, y, 0.12, p, q, 0.015), edge);
    // the tubes, with a torpedo in each
    const aim = 0.12, spots = n === 1 ? [[0, 0]] : n === 2 ? [[0.3, 0], [-0.3, 0]] : [[0, 0.3], [0.3, -0.24], [-0.3, -0.24]], fish = [];
    for (const [x, y] of spots) {
      const t = new T.Group(); t.position.set(x, y, -0.3); t.rotation.y = aim; G.add(t);
      put(new T.CylinderGeometry(0.215, 0.215, 3, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, -1.5), "#aab2b4", t); put(new T.TorusGeometry(0.215, 0.022, 8, 24), "#d5dadb", t);
      for (const z of [-0.5, -1.4]) put(new T.TorusGeometry(0.222, 0.014, 6, 24).translate(0, 0, z), "#6a7376", t);
      const m = mk("mu90"); m.material = mat; m.removeFromParent(); m.position.set(0, 0, -2.95); m.rotation.set(Math.PI / 2, 0, 0); t.add(m); fish.push(m);
    }
    const flap = new T.Group(); flap.position.set(0, h, 0.03); G.add(flap);
    put(bx(2 * w, 2 * h, 0.05, 0, -h, 0), skin, flap); put(bx(2 * w - 0.2, 0.05, 0.05, 0, -h * 0.6, -0.04), "#7d868a", flap); put(bx(2 * w - 0.2, 0.05, 0.05, 0, -h * 1.4, -0.04), "#7d868a", flap);
    const B = s.own.uBox.value, zi = Math.min(hi, lo, fore, aft) - 0.5, zo = Math.max(hi, lo, fore, aft) + 0.12;
    B[0].set(a[0] - w, a[1] - h * Math.cos(tilt), Math.min(sg * zi, sg * zo)); B[1].set(a[0] + w, a[1] + h * Math.cos(tilt), Math.max(sg * zi, sg * zo));
    return {
      z: zc, mat, open(k) { flap.rotation.x = -1.75 * ss(0, 1, k); },
      // the first torpedo leaves its tube: where its tail is and which way it points, in the world
      fire() { G.updateWorldMatrix(true, true); const m = fish[0], p = m.getWorldPosition(V(0, 0, 0)), d = V(0, 1, 0).applyQuaternion(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m.matrixWorld))); const e = V(0, 2, 0).applyMatrix4(m.matrixWorld).sub(p).normalize(); m.visible = false; return { p, d: e.lengthSq() ? e : d }; },
      close() { B[0].set(0, 0, 0); B[1].set(0, 0, 0); G.traverse((o) => { if (o.isMesh && !fish.includes(o)) o.geometry.dispose(); }); G.removeFromParent(); },
    };
  };
})();
