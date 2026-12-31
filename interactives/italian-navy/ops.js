/* Work at sea for "The Italian Navy in 3D": replenishment, loads under a helicopter, submarine rescue, mine clearance and boarding. @VLO225
   Loads after weapons.js and uses its camera, smoke and shapes (FRW.X). Metres. In ship coordinates x runs from the stern to the bow, y up, z to starboard. */
(() => {
  "use strict";
  const O = (window.FRO = { panel: () => null });
  // supply rigs: where the wires start on each supply ship
  const RIG = { vulcano: { x: [107, 143], y: 26.2, z: 12.3 }, etna: { x: [57, 84], y: 23.4, z: 9.9 } };
  const GUESTS = ["cavour", "trieste", "san_giorgio", "san_giusto", "doria", "fremm_gp", "fremm_asw", "ppa_full"];
  const SUBRESCUE = {
    anteo: { crane: "Working_Crane", ang: 1.45, side: -1, deep: 300, tether: 0, txt: "Anteo’s rescue craft SRV-300 takes 12 people at a time and dives to 300 m." },
    olterra: { crane: "Crane_100t", ang: 1.0, side: 1, deep: 600, tether: 1, txt: "The new rescue craft hangs on a cable from the ship and works down to 600 m. The scene uses a crane so you can see it go in. The craft here is a simple model of the older SRV-300." },
  };
  const MINES = {
    gaeta: { crane: "Crane", txt: "Each ship has two Pluto robots. One dives to 300 m, the other to 600 m." },
    cngc: { txt: "The new minehunters will send drone boats and robots ahead, and stay further away themselves." },
  };
  const BOARD = {
    comandanti: { doors: 1, at: [44.2, 5.6, 4.3] }, sirio: { node: "RHIB", at: [43.7, 5.6, 4.4] }, cassiopea: { node: "Boat", at: [31, 7.8, 4.4] }, ppx: { node: "RHIB", at: [45.3, 7.4, 5.1] },
  };
  const SRC = {
    ras: [["Wikipedia, Vulcano class", "https://en.wikipedia.org/wiki/Vulcano-class_logistic_support_ship"], ["Seapower, Vulcano", "https://seapowermagazine.org/italian-navy-commissions-new-logistics-support-ship/?print=pdf"]],
    anteo: [["ISMERLO, SRV-300", "https://ismerlo.org/rescue-systems/italy-rescue-systems/"], ["Wikipedia, SRV-300", "https://en.wikipedia.org/wiki/SRV-300"]],
    olterra: [["EDR Magazine, SDO-SuRS", "https://www.edrmagazine.eu/the-sdo-surs-platform-highlights"], ["Janes, SDO-SuRS", "https://www.janes.com/defence-intelligence-insights/defence-news/mariotti-shipyard-selected-for-italys-new-submarine-rescue-dive-support-vessel"]],
    gaeta: [["Il Sole 24 Ore, Italian minehunters", "https://en.ilsole24ore.com/art/from-the-non-magnetic-fibreglass-hull-sonar-all-features-italian-minesweepers-AIjvIRqC"], ["EDR Magazine, mine force", "https://www.edrmagazine.eu/?p=30783"]],
  };
  const pick = { p: "cavour", s: "fremm_gp" };

  let F, T, V, X, W;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => ((x = cl((x - a) / (b - a))), x * x * (3 - 2 * x));
  const rn = (a, b) => a + Math.random() * (b - a), zz = (a) => rn(-a, a);

  // ---------------------------------------------------------------- shapes. These point along +X, like the ships
  const NAVY = "#6d777c", ORANGE = "#e0681c", DARK = "#1d2326";
  // a hull from cross sections: [x, half width, keel height, deck edge height]
  function hull(st, side, deck, low = 0) {
    const pos = [], q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d), sec = ([x, w, k, h]) => [[x, k, 0], [x, k + (h - k) * 0.3, w * 0.72], [x, h, w], [x, h - low, w * 0.93]];
    for (let i = 0; i < st.length - 1; i++) { const a = sec(st[i]), b = sec(st[i + 1]); for (const m of [1, -1]) for (let j = 0; j < 3; j++) { const f = (p) => [p[0], p[1], p[2] * m]; m > 0 ? q(f(a[j]), f(b[j]), f(b[j + 1]), f(a[j + 1])) : q(f(a[j]), f(a[j + 1]), f(b[j + 1]), f(b[j])); } }
    const body = new T.BufferGeometry(); body.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    const e = sec(st[0]), end = []; for (const m of [1, -1]) end.push(...e[0], ...e[1].map((v, i) => (i === 2 ? v * m : v)), ...e[2].map((v, i) => (i === 2 ? v * m : v)), ...e[0], ...e[2].map((v, i) => (i === 2 ? v * m : v)), st[0][0], st[0][3], 0);
    const back = new T.BufferGeometry(); back.setAttribute("position", new T.Float32BufferAttribute(end, 3));
    const dk = []; for (let i = 0; i < st.length - 1; i++) { const a = sec(st[i])[3], b = sec(st[i + 1])[3]; dk.push(a[0], a[1], a[2], b[0], b[1], b[2], b[0], b[1], -b[2], a[0], a[1], a[2], b[0], b[1], -b[2], a[0], a[1], -a[2]); }
    const d = new T.BufferGeometry(); d.setAttribute("position", new T.Float32BufferAttribute(dk, 3));
    for (const g of [body, back, d]) g.computeVertexNormals();
    return [X.paint(body, side), X.paint(back, side), X.paint(d, deck)];
  }
  const tube = (pts, r, col, n = 24, m = 8) => X.paint(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, m), col);
  const lx = (pts, col, seg) => X.lathe(pts, col, seg).rotateZ(-Math.PI / 2); // turned body along +X
  const SHAPES = {
    // 7.5 m inflatable with a hard hull
    rhib: () => X.merge([...hull([[-3.6, 0.9, -0.45, 0.25], [0, 1, -0.5, 0.25], [2.2, 0.75, -0.35, 0.35], [3.6, 0.05, 0.25, 0.55]], "#3c464b", "#2a3135"), tube([[-3.8, 0.42, 1.12], [0, 0.42, 1.2], [2.2, 0.52, 0.98], [3.5, 0.72, 0.42], [3.85, 0.78, 0], [3.5, 0.72, -0.42], [2.2, 0.52, -0.98], [0, 0.42, -1.2], [-3.8, 0.42, -1.12]], 0.27, "#30383c", 48), X.box(0.8, 1, 0.7, -0.7, 0.85, 0, NAVY), X.box(0.1, 0.4, 0.75, -0.25, 1.5, 0, "#10161a"), X.box(0.5, 0.95, 0.9, -3.7, 0.75, 0, DARK), X.box(0.07, 1.7, 1.6, -2.9, 1.3, 0, "#565f63"), ...[-1.8, 0.6, 1.4].map((x) => X.box(0.45, 0.4, 0.8, x, 0.5, 0, "#22282b"))]),
    // a small wooden trader
    dhow: () => X.merge([...hull([[-12, 2.2, -0.6, 3.1], [-9, 3, -1.4, 2.6], [-3, 3.3, -1.7, 2], [4, 3.1, -1.6, 2], [9, 1.9, -0.9, 2.8], [12.6, 0.1, 1.2, 4.2]], "#6a4a30", "#8c7350", 0.75), ...hull([[-12.05, 2.26, 2.6, 3.25], [-9, 3.07, 2.1, 2.75], [-3, 3.37, 1.5, 2.15], [4, 3.17, 1.5, 2.15], [9, 1.97, 2.3, 2.95], [12.7, 0.12, 3.7, 4.35]], "#d8d2c0", "#8c7350", 0.75), X.box(4.6, 2.5, 3.8, -8.3, 3.3, 0, "#cfc8b4"), X.box(5, 0.16, 4.3, -8.3, 4.62, 0, "#3f6f7c"), X.box(0.05, 0.7, 3.3, -5.97, 3.8, 0, "#141a1d"), X.box(0.16, 8, 0.16, 1, 5, 0, "#5a4028"), X.box(7, 0.12, 0.12, -1.9, 6.4, 0, "#5a4028").rotateZ(0), ...[[4.2, 0.6, "#3a5f73"], [5.8, -0.5, "#a89a78"], [2.9, -0.9, "#7a3e2b"], [-3.8, 0.8, "#a89a78"]].map(([x, z, c]) => X.box(1.3, 0.9, 1.2, x, 1.75, z, c))]),
    // rescue craft, 8.5 m, with the skirt that seals onto the submarine
    srv: () => X.merge([lx([[0, -4.2], [0.7, -4], [1.2, -3.1], [1.35, -1.6], [1.35, 1.9], [1.1, 3.1], [0.6, 3.9], [0, 4.2]], "#e9e6da", 28), lx([[1.37, -0.5], [1.37, 0.5]], ORANGE, 28), lx([[1.12, 3.02], [0.62, 3.9]], "#20282c", 24), X.lathe([[0.95, 0], [0.8, 0.5], [0.8, 1.2]], "#c8c4b6", 24).translate(0, -2.45, 0), X.lathe([[1, -0.06], [1, 0.1]], DARK, 24).translate(0, -2.45, 0), X.lathe([[0.55, 0], [0.55, 0.6], [0.3, 0.75], [0, 0.75]], ORANGE, 20).translate(0.3, 1.2, 0), ...[1, -1].map((m) => X.box(5.6, 0.16, 0.2, 0, -1.65, 1.05 * m, "#394247")), ...[1, -1].map((m) => lx([[0.36, -0.35], [0.4, 0], [0.36, 0.35]], "#394247", 16).translate(-2.8, 0.3, 1.55 * m)), X.box(1, 1.7, 0.1, -3.6, 1, 0, ORANGE), X.box(1, 0.1, 2.6, -3.7, 0, 0, ORANGE), ...[0.7, -0.7].map((z) => X.box(0.25, 0.22, 0.3, 3.2, 0.95, z, "#20282c"))]),
    // mine disposal robot
    rov: () => X.merge([lx([[0, -1.5], [0.22, -1.4], [0.33, -0.9], [0.33, 0.9], [0.22, 1.35], [0, 1.5]], "#e8a013", 20), ...[1, -1].map((m) => lx([[0, -0.85], [0.17, -0.8], [0.17, 0.5], [0, 0.65]], "#2a3135", 14).translate(-0.4, 0, 0.48 * m)), X.box(0.5, 0.5, 0.05, -1.25, 0.35, 0, "#2a3135"), lx([[0.2, 0], [0.2, 0.12], [0, 0.16]], "#0f1416", 14).translate(1.36, 0, 0), X.box(0.16, 0.14, 0.14, 1.05, 0.38, 0, "#2a3135")]),
    charge: () => X.merge([lx([[0, -0.35], [0.16, -0.35], [0.16, 0.35], [0, 0.35]], "#a8302a", 14)]),
    // moored contact mine and its anchor
    mine: () => { const L = [X.paint(new T.SphereGeometry(0.62, 22, 16), "#3a3f3a")]; for (const [e, n] of [[0.95, 5], [0.25, 7]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, d = V(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)); L.push(X.lathe([[0.06, 0.58], [0.045, 0.8], [0, 0.83]], "#5b6058", 8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d))); } L.push(X.box(0.2, 0.2, 0.2, 0, -0.66, 0, "#2b2f2b")); return X.merge(L); },
    sinker: () => X.merge([X.box(1.1, 0.6, 1.1, 0, 0.3, 0, "#4a4f4a")]),
    pallet: () => X.merge([X.box(1.5, 0.15, 1.3, 0, 0.08, 0, "#8a6a42"), X.box(1.3, 1, 1.15, 0, 0.65, 0, "#a79566"), X.box(1.34, 0.06, 1.18, 0, 0.6, 0, DARK), X.box(0.08, 1.02, 1.18, 0.3, 0.65, 0, DARK), X.box(0.08, 1.02, 1.18, -0.3, 0.65, 0, DARK)]),
    load: () => X.merge([[-0.75, 0.7, "#a79566"], [0.8, -0.65, "#5c7382"], [-0.7, -0.7, "#8d8a78"], [0.75, 0.75, "#a79566"]].flatMap(([x, z, c]) => [X.box(1.35, 1.15, 1.25, x, 0.75, z, c), X.box(1.4, 0.15, 1.3, x, 0.08, z, "#8a6a42")]).concat([X.box(1.3, 0.9, 1.2, 0, 1.75, 0, "#7e8c6a")])),
    net: () => X.merge([-1.45, -0.7, 0, 0.7, 1.45].flatMap((a) => [tube([[a, 0, 1.55], [a * 0.95, 1.3, 1.45], [a * 0.5, 2.3, 0.65], [0, 3.1, 0], [a * 0.5, 2.3, -0.65], [a * 0.95, 1.3, -1.45], [a, 0, -1.55]], 0.025, "#1f2a22", 26, 4), tube([[1.55, 0, a], [1.45, 1.3, a * 0.95], [0.65, 2.3, a * 0.5], [0, 3.1, 0], [-0.65, 2.3, a * 0.5], [-1.45, 1.3, a * 0.95], [-1.55, 0, a]], 0.025, "#1f2a22", 26, 4)])),
    nozzle: () => X.merge([lx([[0.2, -1.4], [0.24, -1.2], [0.24, 0.2], [0.17, 0.5], [0.1, 1.1], [0, 1.2]], "#b9bfc0", 16), X.box(0.5, 0.7, 0.3, -0.7, 0.45, 0, "#c9a227")]),
    trolley: () => X.merge([X.box(0.5, 0.35, 0.16, 0, 0, 0, "#c9a227")]),
    ladder: () => X.merge([0.2, -0.2].map((x) => X.box(0.04, 5.2, 0.04, x, 2.6, 0, "#c3c8c9")).concat(Array.from({ length: 15 }, (_, i) => X.box(0.4, 0.035, 0.035, 0, 0.25 + i * 0.34, 0, "#c3c8c9")))),
    seabed: () => {
      const g = new T.PlaneGeometry(560, 560, 110, 110).rotateX(-Math.PI / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, ground(x, z)); }
      g.computeVertexNormals(); const L = [X.paint(g, "#8f8465")];
      for (let i = 0; i < 90; i++) { const a = Math.sin(i * 12.9898) * 43758.5, b = Math.sin(i * 78.233) * 12543.7, x = ((a - Math.floor(a)) - 0.5) * 420, z = ((b - Math.floor(b)) - 0.5) * 420, r = 0.5 + ((a * 7) % 1 + 1) % 1 * 1.7; if (Math.hypot(x, z) < 34) continue; const h = new T.SphereGeometry(r, 7, 5); h.scale(1.3, 0.6, 1).rotateY(i).translate(x, ground(x, z), z); L.push(X.paint(h, i % 3 ? "#5f5a49" : "#4c4a3f")); }
      return X.merge(L);
    },
  };
  const ground = (x, z) => 1.1 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.052) + 0.35 * Math.sin(x * 0.17 + z * 0.11) + 0.12 * Math.sin(z * 0.5 + 0.4 * Math.sin(x * 0.2));
  const make = (k) => { X.bakes[k] ??= SHAPES[k](); const o = X.mk(k); X.prop(o); return o; };
  const show = (o, p, yaw = 0, pit = 0, rol = 0) => { o.position.copy(p); o.quaternion.setFromEuler(new T.Euler(rol, yaw, pit, "YZX")); return o; };

  // a rope or hose that changes its shape every frame
  class Rope {
    constructor(col, r, n = 40) {
      this.n = n; this.r = r; this.k = 6; const g = new T.BufferGeometry(), c = (n + 1) * this.k, ix = [], C = new T.Color(col), cc = new Float32Array(c * 3);
      for (let i = 0; i < c; i++) cc.set([C.r, C.g, C.b], i * 3);
      for (const a of ["position", "normal"]) g.setAttribute(a, new T.BufferAttribute(new Float32Array(c * 3), 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute("color", new T.BufferAttribute(cc, 3));
      for (let i = 0; i < n; i++) for (let j = 0; j < this.k; j++) { const a = i * this.k + j, b = i * this.k + ((j + 1) % this.k); ix.push(a, b, a + this.k, b, b + this.k, a + this.k); }
      g.setIndex(ix); this.g = g; X.bakes.pallet ??= SHAPES.pallet(); this.o = X.mk("pallet"); this.o.geometry = g; this.o.visible = false; X.prop(this.o); X.undo(() => g.dispose());
    }
    // f(0..1) gives the points
    set(f) {
      const P = this.g.attributes.position, N = this.g.attributes.normal, p = Array.from({ length: this.n + 1 }, (_, i) => f(i / this.n)), u = V(), v = V(), d = V();
      for (let i = 0; i <= this.n; i++) {
        d.subVectors(p[Math.min(this.n, i + 1)], p[Math.max(0, i - 1)]); if (d.lengthSq() < 1e-9) d.set(1, 0, 0); d.normalize(); u.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(); v.crossVectors(d, u);
        for (let j = 0; j < this.k; j++) { const a = (j / this.k) * 6.2832, c = Math.cos(a), s = Math.sin(a), q = i * this.k + j, x = u.x * c + v.x * s, y = u.y * c + v.y * s, z = u.z * c + v.z * s; N.setXYZ(q, x, y, z); P.setXYZ(q, p[i].x + x * this.r, p[i].y + y * this.r, p[i].z + z * this.r); }
      }
      P.needsUpdate = N.needsUpdate = true; this.o.visible = true;
    }
    line(a, b, sag = 0) { this.set((t) => a.clone().lerp(b, t).add(V(0, -4 * sag * t * (1 - t), 0))); }
    hide() { this.o.visible = false; }
  }
  // a person. Colour of the clothes, and where he looks
  const man = (c) => { const g = F.people([{ x: 0, y: 0, z: 0, r: 0, c }]); F.scene.add(g); X.prop(g); return g; };

  // ---------------------------------------------------------------- helpers
  const place = (r, x, z, psi = 0) => { r.cx = r.tx = x; r.cz = r.tz = z; r.psi = psi; };
  // bring other ships into the scene and take them away again
  async function guests(ids, mine) {
    F.st.busy = 1; F.ui(); let L;
    try { L = []; for (const id of ids) L.push(await F.load(id)); } catch (e) { console.error(e); F.toast("A ship could not be loaded."); }
    F.st.busy = 0;
    if (X.run() !== mine) return null;
    if (!L || L.length < ids.length) { X.finish(); return null; }
    F.extra(L); X.undo(() => { F.extra([]); for (const r of L) { place(r, 0, 0); r.heel = 0; r.dy = r.dyT = 0; r.vy = 0; r.mUp = null; r.kw = 1; } });
    return L;
  }
  function slow(v, ...L) { const d = F.drift(), x = d.x; d.x = v; for (const s of L) s.kw = v / x; X.undo(() => { d.x = x; for (const s of L) s.kw = 1; }); }
  function turnCrane(s, node, side) { const o = s.P[node]; if (!o) return null; const y = o.rotation.y; X.undo(() => (o.rotation.y = y)); return (a) => { o.rotation.y = y - a * side; o.updateWorldMatrix(true, true); }; }
  // the end of a crane arm: the point furthest from its pivot
  function craneTip(o) { const inv = o.matrixWorld.clone().invert(), v = V(), b = V(); o.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (Math.hypot(v.x, v.z) > Math.hypot(b.x, b.z)) b.copy(v); } }); return () => o.localToWorld(b.clone()); }
  // the highest place on the side of a ship that a wire can reach, in ship coordinates
  function sideAt(r, x, sd) {
    r.root.updateMatrixWorld(true); const B = r.B / 2, rc = new T.Raycaster(); let best = null;
    for (let y = 14; y > 4; y -= 1) { const a = X.wpos(r, [x, y, sd * 60]), d = X.wpos(r, [x, y, 0]).sub(a).normalize(); rc.set(a, d); rc.far = 60; const h = rc.intersectObjects(r.meshes, false)[0]; if (!h) continue; const z = 60 - h.distance; if (z > B * 0.86) return V(x, y, sd * (z + 0.15)); if (!best || z > Math.abs(best.z)) best = V(x, y, sd * z); }
    return best || V(x, 8, sd * B);
  }
  const say = (r, k, t) => { if (!r[k]) { r[k] = 1; X.cap(t); return true; } };
  const once = (r, k) => (r[k] ? false : (r[k] = 1));
  const rotor = (h, dt, k) => { const P = h.userData.P; P.Rotor_Main?.rotateY(dt * (3 + 21 * k)); P.Rotor_Tail?.rotateZ(dt * 40 * k); F.snd.heli?.(k * cl(150 / (30 + X.far(h.position)))); };
  const NM = { sh101: "AW101", sh90: "SH-90" };

  // ---------------------------------------------------------------- replenishment at sea
  async function ras() {
    const s = X.begin("ras", {}), mine = X.run(), G = RIG[s.id]; mine.step = () => {}; mine.t = 0; X.cap("The other ships are on their way.");
    const list = [["p", -1], ["s", 1]].filter(([k]) => pick[k]).map(([k, sd]) => ({ id: pick[k], sd }));
    if (!list.length) { X.finish(); F.toast("Choose a ship first."); return; }
    const L = await guests(list.map((x) => x.id), mine); if (!L) return;
    const Xm = s.cx - s.L / 2 + (G.x[0] + G.x[1]) / 2, half = s.d.B / 2, GAP = 46;
    const R = list.map(({ sd }, i) => { const r = L[i]; return { r, sd, z: sd * (half + GAP + r.d.B / 2), x: Xm + (r.L > 170 ? -r.L * 0.08 : 0), lag: i * 3 }; });
    for (const g of R) {
      place(g.r, g.x, g.z); g.r.root.position.set(g.x - g.r.L / 2, 0, g.z); g.r.root.rotation.set(0, 0, 0);
      g.rig = G.x.map((x, j) => ({ a: V(x, G.y, g.sd * G.z), b: sideAt(g.r, cl(x - s.L / 2 + s.cx - g.x + g.r.L / 2, 14, g.r.L - 14), -g.sd), wire: new Rope("#9a9d9c", 0.045, 24), hose: j ? null : new Rope("#22282b", 0.13, 72), shot: j ? null : new Rope("#e8762a", 0.03, 24), j }));
      const f = g.rig[0]; f.noz = make("nozzle"); f.tr = [0, 1, 2, 3].map(() => make("trolley")); g.rig[1].pal = make("pallet"); g.rig[1].tr = make("trolley");
      for (const o of [f.noz, ...f.tr, g.rig[1].pal, g.rig[1].tr]) o.visible = false;
      place(g.r, g.x - 270 - g.lag * 22, g.z + g.sd * 34);
    }
    const g0 = R[0], sd = g0.sd, zm = sd * (half + GAP / 2), names = R.map((g) => g.r.d.n);
    mine.t = 0; X.cap(`${names.join(" and ")} wait${names.length > 1 ? "" : "s"} behind the supply ship.`);
    X.cut(() => ({ p: V(R[0].x - 520, 74, -sd * 22), t: V(-150, 0, 0), f: 52 }));
    mine.step = (dt) => {
      const r = mine, t = r.t, end = 57;
      for (const g of R) {
        const k = ss(1 + g.lag * 0.5, 15 + g.lag * 0.5, t), o = Math.max(0, t - end - g.lag * 0.5), psi = g.sd * 0.32 * ss(2.5, 7, o);
        place(g.r, mix(g.x - 270 - g.lag * 22, g.x, k) + 1.5 * o + 1.1 * o * o * ss(0, 3, o), g.z + g.sd * (34 * (1 - k) + 0.9 * Math.max(0, o - 2.5) ** 2), psi); g.r.heel = -g.sd * 0.05 * ss(2.5, 4.5, o);
        const T0 = 17 + g.lag * 0.4;
        for (const w of g.rig) {
          const a = X.wpos(s, w.a), b = X.wpos(g.r, w.b), wire = ss(T0 + 2, T0 + 6, t) * (1 - ss(53, 55, t)), e = a.clone().lerp(b, wire), on = (u) => a.clone().lerp(e, u).add(V(0, -3.2 * u * (1 - u) * wire, 0));
          wire > 0.01 ? w.wire.set(on) : w.wire.hide();
          if (w.shot) { const u = cl((t - T0) / 1.1), from = V(a.x, a.y - 11, a.z), z = b.clone().sub(from); if (u > 0 && wire < 0.98 && t < 40) { w.shot.set((q) => from.clone().addScaledVector(z, q * u).add(V(0, 9 * q * u * (1 - q * u), 0))); if (once(g, "sh")) { X.bang(1500, 200, 0.4, 1, from); X.glow.flash(from, 0.6, X.HOT, 0.08); } } else w.shot.hide(); }
          if (w.hose) {
            const p = ss(T0 + 7, T0 + 13, t) * (1 - ss(47, 52, t)), n = 4;
            w.noz.visible = p > 0.001; w.tr.forEach((o, i) => { o.visible = p > 0.02; o.position.copy(on(p * ((i + 1) / n) * 0.97)).add(V(0, -0.15, 0)); });
            if (p > 0.001) {
              const tip = on(p * 0.985).add(V(0, -0.55, 0)), top = on(0).add(V(0, -1, 0)), flow = t > 32 && t < 47 ? 0.12 : 0;
              w.hose.set((u) => { const q = u * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, A = i ? on(p * (i / n) * 0.97).add(V(0, -0.4, 0)) : top, B = i === n - 1 ? tip : on(p * ((i + 1) / n) * 0.97).add(V(0, -0.4, 0)); return A.lerp(B, f).add(V(0, -4 * f * (1 - f) * (mix(5.2, 3.1, p) + flow * Math.sin(t * 5 + q * 4)), 0)); });
              const d = b.clone().sub(a).normalize(); w.noz.position.copy(tip); w.noz.quaternion.setFromUnitVectors(V(1, 0, 0), d); g.tip = tip;
            } else w.hose.hide();
          } else {
            const u = t < T0 + 9 || t > 50 ? 0 : 0.5 - 0.5 * Math.cos((t - T0 - 9) * 0.52), sh = wire > 0.97 && t > T0 + 8 && t < 51; w.pal.visible = w.tr.visible = sh;
            if (sh) { const p = on(cl(u, 0.04, 0.95)); w.tr.position.copy(p).add(V(0, -0.1, 0)); show(w.pal, p.add(V(0, -2, 0)), 0.1 * Math.sin(t), 0, 0.05 * Math.sin(t * 1.7)); X.glow && 0; }
          }
        }
      }
      const A = (x, y, z) => V(Xm + x, y, z);
      if (t > 8 && say(r, "b", "One by one they come up alongside, a little faster than the supply ship.")) { const p = A(66, 27, sd * (half + 6)); X.cut(() => ({ p, t: V(g0.r.cx + 10, 9, g0.r.cz), f: 46 })); }
      if (t > 16.4 && say(r, "c", "A thin line is shot across. The crew uses it to pull over the heavy wire.")) X.cut(() => ({ p: A(34, 20, sd * (half + 5)), t: A(-6, 11, sd * (half + 40)), f: 52 }));
      if (t > 23.6 && say(r, "d", "Then the fuel hose runs out along the tight wire.")) X.cut(() => { const q = g0.tip || X.wpos(s, g0.rig[0].a); return { p: q.clone().add(V(11, 2.6, -sd * 7)), t: q.clone().add(V(-2, -1, sd * 6)), f: 48 }; });
      if (t > 30.6 && say(r, "e", "Its nozzle clicks into the socket, and the fuel can flow. Food and spares cross on the second wire.")) { X.bang(300, 90, 0.3, 0.8, g0.tip || V()); X.cut(() => ({ p: A(104, 9, zm), t: A(0, 11, zm), f: 46 })); }
      if (t > 38 && say(r, "f", "All ships hold the same speed and course, about 46 m apart. Water squeezed between the hulls keeps trying to push them around.")) { const a0 = t; X.cut(() => { const a = 0.5 + (r.t - a0) * 0.05; return { p: V(Xm - 165 * Math.cos(a), 128, sd * 150 * Math.sin(a)), t: V(Xm - 10, 0, R.length > 1 ? 0 : zm), f: 50 }; }); }
      if (t > 46.6 && say(r, "g", "Done. In real life this can take hours. The hose goes back and the wire is let go.")) X.cut(() => ({ p: A(-46, 17, sd * (half + 7)), t: A(8, 13, sd * (half + 34)), f: 50 }));
      if (t > end - 0.6 && say(r, "h", "Then they speed up and turn away from the supply ship.")) X.cut(() => ({ p: V(s.L / 2 + 210, 34, -sd * 24), t: V(30, 6, sd * 34), f: 48 }));
      if (t > end + 12) X.finish();
    };
    F.ui();
  }

  // ---------------------------------------------------------------- loads under a helicopter
  async function vertrep() {
    const s = X.begin("vert", {}), mine = X.run(), sg = X.sunSide(), pad = s.pad, idx = F.places(s.id).indexOf(pad), kind = pad[0]; mine.step = () => {}; X.cap("The helicopter gets ready.");
    const L = await guests(["fremm_asw"], mine); if (!L) return; const r2 = L[0], pad2 = r2.pad; place(r2, -30, sg * 175);
    let h; try { h = await F.air(kind, s); } catch { F.toast("The helicopter could not be loaded."); if (X.run() === mine) X.finish(); return; }
    if (X.run() !== mine) return h.removeFromParent();
    F.hide(s, (a, o) => o === idx); F.hide(r2, () => true); X.undo(() => { F.hide(s, null); F.hide(r2, null); h.removeFromParent(); F.snd.heli?.(0); });
    const Y = pad[3], Y2 = pad2[3], home = () => X.wpos(s, [pad[1], Y, 0]), pick0 = () => X.wpos(s, [4.6, Y, 0]), drop = () => X.wpos(r2, [pad2[1] - 1, Y2, 0]), LEN = 9.5;
    const load = make("load"), net = make("net"), rope = new Rope("#2b3135", 0.03, 10); let hold = 0, p = pick0(), v = V(), hp = home(), pv = V(), spin = 0, landed = 0;
    // seconds, where, height over the deck
    const K = [[0, home, 0], [2.5, home, 0], [6, home, 13], [9.5, pick0, 13.2], [12, pick0, 13.2], [15.5, pick0, 24], [28.5, drop, 26], [29.5, drop, 26], [35, drop, LEN + 2.9], [36.5, drop, LEN + 2.7], [40, () => drop().add(V(0, 0, -sg * 20)), 24], [50, home, 24], [70, home, 24]];
    mine.t = 0; X.cap(`Vertical replenishment: an ${NM[kind]} takes food and spares to a frigate.`);
    X.cut(() => ({ p: X.wpos(s, [-24, Y + 7, 27 * sg]), t: hp.clone().add(V(0, 1, 0)).lerp(p, 0.4), f: 48 }));
    mine.step = (dt) => {
      const r = mine, t = r.t; spin = Math.min(1, spin + dt * 0.6);
      let i = K.findIndex((k) => k[0] > t); i = i < 1 ? K.length - 1 : i; const a = K[i - 1], b = K[i], u = ss(a[0], b[0], t), A = a[1](), B = b[1](), q = A.lerp(B, u); q.y += mix(a[2], b[2], u); q.y += t > 2.5 ? 0.15 * Math.sin(t * 1.9) : 0;
      const w = q.clone().sub(hp).divideScalar(Math.max(dt, 1e-3)); pv.lerp(w, 1 - Math.exp(-dt * 2)); hp.copy(q);
      show(h, hp, 0, -0.012 * cl(pv.x, -14, 14) - 0.02, 0.016 * cl(pv.z, -22, 22)); rotor(h, dt, spin);
      const hook = hp.clone().add(V(0, 0.6, 0)), top = () => p.clone().add(V(0, 3.1, 0)); if (t > 11.6 && t < 36) hold = 1; else hold = 0;
      if (hold && !landed) {
        v.y -= 9.8 * dt; v.multiplyScalar(Math.exp(-dt * 0.35)); p.addScaledVector(v, dt); const d = top().sub(hook), l = d.length();
        if (l > LEN) { d.divideScalar(l); p.addScaledVector(d, LEN - l); const o = v.dot(d) - pv.dot(d); if (o > 0) v.addScaledVector(d, -o); }
        const f0 = pick0(), f1 = drop(); if (Math.hypot(p.x - f0.x, p.z - f0.z) < 9 && p.y < f0.y) { p.y = f0.y; v.set(0, 0, 0); if (t < 13) { p.x = f0.x; p.z = f0.z; } } if (t > 29 && p.y < f1.y + 0.02) { landed = 1; X.bang(160, 50, 0.4, 0.7, p); }
      } else if (landed) p.copy(drop()); else p.copy(pick0());
      const yaw = hold ? 0.12 * Math.sin(t * 0.6) : 0; show(load, p, yaw); show(net, p, yaw); hold ? rope.line(hook, top(), 0) : rope.hide();
      if (t > 9.8 && say(r, "b", "It hovers over the deck while the crew hooks on the load.")) X.cut(() => ({ p: X.wpos(s, [-13, Y + 5, 13 * sg]), t: p.clone().lerp(hp, 0.55), f: 56 }));
      if (t > 15.4 && say(r, "c", "The net swings below it on the way across.")) X.cut(() => ({ p: hp.clone().add(V(-31, 1, -22 * sg)), t: hp.clone().add(V(4, -7, 10 * sg)), f: 50 }));
      if (t > 28.6 && say(r, "d", "Now the careful part: down onto a small deck that moves.")) X.cut(() => ({ p: X.wpos(r2, [-24, Y2 + 9, -21 * sg]), t: p.clone().lerp(hp, 0.3).lerp(drop(), 0.3), f: 58 }));
      if (t > 36.6) say(r, "e", "Delivered. The ships never came near each other, which helps in rough seas.");
      if (t > 42.5) X.finish();
    };
    F.ui();
  }

  // ---------------------------------------------------------------- rescue from a submarine on the seabed
  const FLOOR = -62;
  async function rescue() {
    const s = X.begin("resc", {}), mine = X.run(), C = SUBRESCUE[s.id], sd = C.side; mine.step = () => {}; X.cap("A submarine cannot come up on its own.");
    const L = await guests(["todaro"], mine); if (!L) return; const d = L[0]; slow(0, s, d);
    const turn = turnCrane(s, C.crane, -1), co = s.P[C.crane]; const tip = craneTip(co); turn(C.ang);
    const over = tip().setY(0), psi = 0.5; d.dy = d.dyT = FLOOR + 5.4; d.mUp = d.mast.map(() => false); d.heel = 0.1; turn(0);
    // the hatch behind the sail comes to rest below the crane, a little to one side
    const hx = 19, off = V(26, 0, sd * 30), ctr = over.clone().add(off).add(V(Math.cos(psi) * (d.L / 2 - hx), 0, Math.sin(psi) * (d.L / 2 - hx))); place(d, ctr.x, ctr.z, psi);
    const bed = make("seabed"); bed.position.set(ctr.x, FLOOR - 0.4, ctr.z); bed.receiveShadow = true; bed.castShadow = false; bed.visible = false; d.root.visible = false;
    const srv = make("srv"), rope = new Rope("#2b3135", 0.05, 30), tether = C.tether ? new Rope("#d9b13b", 0.045, 60) : null; let hatch = null, p = V(), yaw = 0, pp = V(), sp = 0;
    const people = parseInt(d.d.crew) || 27;
    mine.t = 0; X.cap(`A crane puts the rescue craft in the water.`);
    X.cut(() => ({ p: over.clone().add(V(21, 5, sd * 17)), t: p.clone().add(V(0, 1.4, -sd * 2)), f: 50 }));
    const down = () => { if (!hatch) { d.root.updateMatrixWorld(true); const a = X.wpos(d, [hx, 14, 0]), b = X.wpos(d, [hx, 0, 0]).sub(a).normalize(), rc = new T.Raycaster(a, b, 0, 30), h = rc.intersectObjects(d.meshes, false)[0]; hatch = (h ? h.point : X.wpos(d, [hx, 3.4, 0])).clone().add(V(0, 2.3, 0)); } return hatch; };
    mine.step = (dt) => {
      const r = mine, t = r.t, up = t > 47, tt = up ? 47 - (t - 47) * 0.95 : t; // the way back is the same film backwards
      turn(C.ang * ss(0, 4, up ? tt - 36.5 : t)); const e = tip();
      if (F.st.env !== "under") {
        const y = up ? mix(-1.2, e.y - 5.6, ss(47.6, 53, t)) : mix(e.y - 5.2, -1.3, ss(4, 9, t)); p.set(e.x, y, e.z); yaw = 0; show(srv, p, 0, 0, 0.03 * Math.sin(t * 1.3)); rope.line(e, p.clone().add(V(0, 1.9, 0)), 0);
        if (!up && y < 0.6 && once(r, "sp")) { X.splash(p.clone().setY(0), 2.6); X.bang(700, 90, 1, 0.9, p); }
        if (up && y < 1.5) for (let n = dt * 40; n > Math.random(); n--) X.puff(p.clone().add(V(zz(3.4), -1, zz(1.3))), V(zz(1), rn(0, 2), zz(1)), { life: 0.8, size: 0.2, grow: 0.7, op: 0.3, shade: 1.2, grav: 7, rise: 0 });
      } else {
        rope.hide(); const h = down(), a = over.clone().setY(-9), u = t < 40 ? ss(10, 24, t) : 1 - ss(37, 47, t) * 0.75, hi = h.clone().add(V(0, 9, 0)); hi.x -= 7 * Math.cos(psi); hi.z -= 7 * Math.sin(psi);
        const dock = t < 34 ? ss(24, 29.5, t) : 1 - ss(36, 39.5, t); p.copy(a).lerp(hi, u).lerp(h, dock); const q = p.clone().sub(pp); sp = q.length() / Math.max(dt, 1e-3); pp.copy(p); yaw = -psi * ss(14, 23, t);
        show(srv, p, yaw, -0.12 * ss(0.5, 5, sp) * (1 - dock) * (t < 34 ? 1 : -1) , d.heel * 0.6 * dock);
        const f = V(1, 0, 0).applyQuaternion(srv.quaternion), n = p.clone().addScaledVector(f, 3.3).add(V(0, 0.95, 0)); for (const z of [0.7, -0.7]) { const c = n.clone().add(V(0, 0, z).applyQuaternion(srv.quaternion)); X.glow.put(c, c, 0.32, [5, 5.4, 4.6], 1); X.glow.put(c.clone().addScaledVector(f, 13).add(V(0, -4, 0)), c, 0.6, [0.5, 0.75, 0.7], 0.5); }
        if (sp > 0.8) X.bubbles(p.clone().addScaledVector(f, -3.6), dt * 26, 0.6);
        if (Math.random() < dt * 5) X.bubbles(X.wpos(d, [44, 2.5, 1]), 1.5, 0.5);
        if (tether) tether.line(over.clone().setY(-3), p.clone().add(V(0, 1.9, 0)), -3);
      }
      if (t > 10 && t < 47 && once(r, "u")) { X.env("under"); bed.visible = d.root.visible = true; pp.copy(over).setY(-9); X.cap(`Now down through the dark. Here the sea is 60 m deep. A real rescue can be ${C.deep} m down.`); X.cut(() => { const f = V(1, 0, 0).applyQuaternion(srv.quaternion); return { p: p.clone().addScaledVector(f, -13).add(V(2, 6.5, 9 * sd)), t: p.clone().addScaledVector(f, 6).add(V(0, -5, 0)), f: 52 }; }); }
      if (t > 17 && say(r, "a", "The submarine lies on the seabed. Its crew waits, using as little air as possible.")) { const a = X.wpos(d, [58, 8, 34]); X.cut(() => ({ p: a, t: X.wpos(d, [25, 4, 0]).lerp(p, 0.35), f: 52 })); }
      if (t > 23.6 && say(r, "b", "It settles on the escape hatch. The skirt underneath must seal tight.")) { const a = X.wpos(d, [hx + 15, 9, 17]); X.cut(() => ({ p: a, t: p.clone().lerp(down(), 0.55).add(V(0, -0.8, 0)), f: 52 })); X.snd.ping(); }
      if (t > 29.8 && once(r, "k")) X.bang(180, 50, 0.6, 1, p);
      if (t > 30 && say(r, "c", `Water is pumped out of the skirt, the hatches open, and 12 people climb up. With ${people} on board it takes ${Math.ceil(people / 12)} trips.`)) { const a = X.wpos(d, [hx - 12, 7, -15]); X.cut(() => ({ p: a, t: p.clone().add(V(0, -1, 0)), f: 44 })); }
      if (t > 37 && say(r, "e", "Up again with the first 12.")) { const a = X.wpos(d, [hx - 4, 5.2, 13]); X.cut(() => ({ p: a, t: p.clone().add(V(0, 0.5, 0)), f: 56 })); }
      if (t > 47 && once(r, "s")) { X.env("sea"); bed.visible = d.root.visible = false; tether?.hide(); X.cap("Back on board, a pressure chamber may be waiting for them."); X.cut(() => ({ p: over.clone().add(V(-19, 4.5, sd * 18)), t: p.clone().add(V(0, 1.6, -sd * 2)), f: 50 })); }
      if (t > 56) X.finish();
    };
    F.ui();
  }

  // ---------------------------------------------------------------- mine clearance
  // the sonar beam: a soft cone with rings that run outward
  function beam() {
    const g = new T.ConeGeometry(1, 1, 40, 1, true).translate(0, -0.5, 0).rotateZ(Math.PI / 2), u = { t: { value: 0 }, k: { value: 0 } };
    const o = new T.Mesh(g, new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: u, vertexShader: "out float d;void main(){d=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;in float d;out vec4 o;uniform float t,k;void main(){float r=pow(max(0.,1.-abs(fract(d*3.-t)-.5)*2.),7.);o=vec4(vec3(.16,.72,.68)*(.035+r*.7)*k*(1.-d*d)*smoothstep(0.,.05,d),0.);}" }));
    o.frustumCulled = false; o.renderOrder = 21; F.scene.add(o); X.prop(o); X.undo(() => { g.dispose(); o.material.dispose(); });
    return (a, dir, len, w, k, dt) => { o.position.copy(a); o.quaternion.setFromUnitVectors(V(1, 0, 0), dir); o.scale.set(len, w, w); u.t.value += dt * 0.9; u.k.value = k; o.visible = k > 0.001; };
  }
  function clearMine() {
    const s = X.begin("mine", {}), r0 = X.run(), C = MINES[s.id], sg = X.sunSide(); slow(1.6, s);
    const M = V(s.cx + 105, -13, sg * 175), floor = -44, bed = make("seabed"), mine = make("mine"), sink = make("sinker"), chain = new Rope("#30342f", 0.05, 20), rov = make("rov"), cable = new Rope("#e0c24a", 0.018, 60), charge = make("charge"), cone = beam();
    bed.position.set(M.x - 40, floor, M.z - 60 * sg); bed.castShadow = false; sink.position.set(M.x + 2, floor + ground(42, 60 * sg), M.z); for (const o of [bed, mine, sink, rov, charge]) o.visible = false;
    const tn = C.crane && turnCrane(s, C.crane, 1), tip = C.crane && craneTip(s.P[C.crane]), src = () => X.wpos(s, [s.L * 0.66, s.bot - 0.6, 0]), out = V(); let p = V(), yaw = 0, gone = 0, ang = 0;
    X.cap(C.crane ? "The minehunter creeps along. Her fibreglass hull does not set off magnetic mines." : "The minehunter creeps along, looking for mines."); X.cut(() => ({ p: V(s.cx + 74, 13, sg * 62), t: V(s.cx, 5, 0), f: 44 }));
    const to = V(M.x - 26, 0, M.z - 60 * sg), way = (u) => V(mix(M.x - 62, M.x - 2.6, u), mix(-9, M.y - 0.5, ss(0, 0.7, u)), mix(M.z - 62 * sg, M.z - 1.2 * sg, u) + 9 * sg * Math.sin(u * 3.14) * (1 - u)), under = () => F.st.env === "under";
    r0.step = (dt) => {
      const r = r0, t = r.t, bob = V(0.12 * Math.sin(t * 0.8), 0.18 * Math.sin(t * 0.63), 0), m = M.clone().add(bob), u = under();
      mine.visible = sink.visible = bed.visible = u && !gone; charge.visible = u && t > 29.3 && !gone; if (u && !gone) { show(mine, m, t * 0.05, 0.06 * Math.sin(t * 0.7)); chain.line(m.clone().add(V(0, -0.7, 0)), sink.position.clone().add(V(0, 0.6, 0)), 0); } else chain.hide();
      if (u && t < 12) { ang = 0.35 + 0.65 * Math.sin((t - 3) * 0.75 + 0.2); const a = src(), aim = m.clone().sub(a), base = Math.atan2(aim.z, aim.x), k = ss(8, 9.4, t), an = mix(base + (ang - 0.4) * sg * -1, base, k); out.set(Math.cos(an), aim.y / Math.hypot(aim.x, aim.z), Math.sin(an)).normalize(); cone(a, out, 215, mix(26, 15, k), 1, dt); r.pg = (r.pg ?? 0) - dt; if (r.pg < 0) { r.pg = 1.3; X.snd.ping(); } } else cone(V(), V(1, 0, 0), 1, 1, 0, dt);
      if (t > 3 && once(r, "a")) { X.env("under"); X.cap("Her sonar sweeps the water ahead."); X.cut(() => ({ p: V(s.cx - 26, -8, sg * 58), t: V(s.cx + 40, -9, sg * 26), f: 62 })); }
      if (t > 9.6 && say(r, "b", "An echo. A steel ball on a chain, waiting for a ship to touch it.")) X.cut(() => ({ p: M.clone().add(V(-5.2, 1.6, -4.4 * sg)), t: M.clone().add(V(0, -0.4, 0)), f: 42 }));
      if (t > 13.4 && once(r, "c")) {
        if (C.crane) { X.env("sea"); X.cap("Nobody goes near it. A small robot does."); X.cut(() => ({ p: X.wpos(s, [-13, 5.5, 11 * sg]), t: X.wpos(s, [1, 3, 0]), f: 48 })); } else { r.skip = 1; X.cap("Nobody goes near it. A small robot does."); }
      }
      if (C.crane && t > 13.4 && t < 19.4) { tn(3.14 * ss(13.4, 16, t)); const e = tip(); p.set(e.x, mix(e.y - 2.2, -0.6, ss(16, 18.6, t)), e.z); rov.visible = true; show(rov, p, Math.PI / 2 + 0.2 * Math.sin(t)); cable.line(e, p.clone().add(V(0, 0.4, 0)), 0); if (p.y < 0.3 && once(r, "sp")) X.splash(p.clone().setY(0), 0.9); }
      const T0 = C.crane ? 19.4 : 13.4;
      if (t > T0 && once(r, "d")) { X.env("under"); rov.visible = true; X.cap("It swims to the mine on a thin cable. The crew sees what its camera sees."); X.cut(() => { const f = V(1, 0, 0).applyQuaternion(rov.quaternion); return { p: p.clone().addScaledVector(f, -4.6).add(V(0, 1.5, 0)).addScaledVector(X.side(f), 1.6), t: p.clone().addScaledVector(f, 5), f: 52 }; }); }
      if (t > T0 && !gone) {
        const g = t < 31 ? ss(T0, 28.5, t) : 1 - ss(31, 37, t) * 0.8, q = way(g), v = way(Math.min(1, g + 0.02)).sub(way(Math.max(0, g - 0.02))); p.copy(q).add(V(0, 0.05 * Math.sin(t * 2), 0)); if (g < 0.97) yaw = Math.atan2(-v.z, v.x); show(rov, p, yaw, 0.04 * Math.sin(t * 1.3)); rov.visible = true;
        const f = V(1, 0, 0).applyQuaternion(rov.quaternion), n = p.clone().addScaledVector(f, 1.15).add(V(0, 0.4, 0)); X.glow.put(n, n, 0.14, [6, 6, 5], 1); X.glow.put(n.clone().addScaledVector(f, 6), n, 0.3, [0.6, 0.8, 0.7], 0.5); cable.line(way(0).add(V(-30, 5, -30 * sg)), p.clone().addScaledVector(f, -1.4), 2.5); if (Math.random() < dt * 14) X.bubbles(p.clone().addScaledVector(f, -1.3), 1, 0.3);
        if (t > 29.3) show(charge, m.clone().add(V(-0.3, -1.05, -0.1 * sg)), 0.6, 1.3);
      }
      if (t > 25.8 && say(r, "e", "It leaves a small charge next to the mine and swims away.")) X.cut(() => ({ p: M.clone().add(V(-0.8, 1.7, -6.6 * sg)), t: M.clone().add(V(-1.1, -0.3, 0)), f: 46 }));
      if (t > 34.4 && once(r, "f")) { gone = 1; rov.visible = false; cable.hide(); charge.visible = false; X.env("sea"); X.cap("Everyone moves well away, and then…"); X.cut(() => ({ p: V(M.x - 34, 12, M.z + sg * 165), t: V(M.x - 40, 14, M.z - sg * 40), f: 46 })); if (tn) tn(0); }
      if (t > 37.4 && once(r, "g")) { X.column(V(M.x, 0, M.z), 1.15); X.cap("Gone. One lane is safe again. There are often hundreds more to check."); }
      if (t > 45) X.finish();
    };
    F.ui();
  }

  // ---------------------------------------------------------------- boarding
  async function board() {
    const s = X.begin("board", {}), mine = X.run(), C = BOARD[s.id], sd = X.sunSide(), word = sd > 0 ? "Stbd" : "Port"; mine.step = () => {}; X.cap("A small trading boat does not answer the radio.");
    const pad = s.pad, idx = F.places(s.id).indexOf(pad); let h = null; try { h = await F.air(pad[0], s); } catch {} if (X.run() !== mine) return h?.removeFromParent();
    if (h) { F.hide(s, (a, o) => o === idx); X.undo(() => { F.hide(s, null); h.removeFromParent(); F.snd.heli?.(0); }); }
    slow(3.2, s); if (C.doors) { const o = s.open; s.open = 1; X.undo(() => (s.open = o)); }
    const nd = C.node && s.P[`${C.node}_${word}`]; const dhow = make("dhow"), boat = make("rhib"), ladder = make("ladder"), l1 = new Rope("#2b3135", 0.03, 6), l2 = new Rope("#2b3135", 0.03, 6); boat.visible = ladder.visible = false;
    const D = V(s.cx + 46, 0, s.cz + sd * 235), dq = new T.Quaternion(), bq = new T.Quaternion(); let bp = V(), by = 0, wob = 0;
    const team = Array.from({ length: 7 }, (_, i) => man("#1c2429")), locals = [[8.2, 2.05, 0.5], [7, 1.95, -0.9], [0.2, 1.3, 1.7]].map((q, i) => ({ q, o: man(["#9a7a4a", "#4a6a80", "#b8b2a0"][i]) })), seat = [[-1.6, 0.35, 0], [0.5, 0.35, 0.45], [0.5, 0.35, -0.45], [1.5, 0.35, 0.35], [1.5, 0.35, -0.35], [-2.4, 0.35, 0.5], [-2.4, 0.35, -0.5]];
    team.forEach((m) => (m.visible = false));
    const float = (o, p, yaw, L, q, k = 1) => { const c = Math.cos(yaw), n = -Math.sin(yaw), y0 = X.sea(p), a = F.sea(p.x + (c * L) / 2, p.z + (n * L) / 2), b = F.sea(p.x - (c * L) / 2, p.z - (n * L) / 2), l = F.sea(p.x - n * 1.5, p.z + c * 1.5), e = F.sea(p.x + n * 1.5, p.z - c * 1.5); q.setFromEuler(new T.Euler(cl(((e - l) / 3) * -0.6, -0.2, 0.2) * k, yaw, cl(((a - b) / L) * 0.8, -0.2, 0.2), "YZX")); o.position.set(p.x, (L < 9 ? mix((y0 + a + b) / 3, Math.max(y0, a, b, l, e), 0.75) : (y0 + a + b) / 3) + p.y, p.z); o.quaternion.slerp(q, 0.25); };
    const start = V(C.at[0], C.at[1], C.at[2] * sd), deck = V(C.at[0], C.at[1], (s.B / 2 + 1.9) * sd), side0 = () => { const p = X.wpos(s, [C.at[0], 0, 0]); p.z = s.cz + (s.B / 2 + 2.2) * sd; p.y = 0; return p; };
    const at = V(-2.2, 0, -sd * 4.75), B = [V(), V(), V(), V()];
    const route = (u) => { B[0].copy(side0()); B[1].copy(B[0]).add(V(38, 0, sd * 60)); B[3].copy(D).add(at); B[2].copy(B[3]).add(V(-85, 0, -sd * 30)); const w = 1 - u; return V().addScaledVector(B[0], w * w * w).addScaledVector(B[1], 3 * w * w * u).addScaledVector(B[2], 3 * w * u * u).addScaledVector(B[3], u * u * u); };
    mine.t = 0; X.cap("A small trading boat does not answer the radio. The patrol ship goes to have a look.");
    X.cut(() => ({ p: V(s.cx - 78, 24, s.cz - sd * 40), t: V(s.cx + 26, 3, s.cz + sd * 95), f: 48 }));
    mine.step = (dt) => {
      const r = mine, t = r.t;
      float(dhow, D, 0.03, 22, dq); dhow.updateMatrixWorld(true); locals.forEach(({ q, o }, i) => { o.position.copy(dhow.localToWorld(V(...q))); o.rotation.y = [0.4, 2.2, -sd * -1.5][i] + 0.2 * Math.sin(t * 0.4 + i); });
      if (h) { const a = t * 0.16 + 1, R = 52, q = V(D.x + Math.cos(a) * R, 27 + 1.2 * Math.sin(t * 0.5), D.z + Math.sin(a) * R * 0.8); show(h, q, -a - Math.PI / 2, -0.05, 0.14); h.rotation.x = 0.14; rotor(h, dt, 1); }
      // the boat: on the ship, on its wires, on the water
      const low = ss(6.2, 10, t), run = ss(11, 24.5, t);
      if (t > 3) { boat.visible = true; if (nd) { if (once(r, "nd")) { nd.visible = false; X.undo(() => (nd.visible = true)); } } }
      if (t < 11) { const k = ss(3.2, 6, t), p = X.wpos(s, V().lerpVectors(start, deck, k)); const w = side0(); p.y = mix(p.y, X.sea(w) + 0.25, low); p.z = mix(p.z, w.z, low); bp.copy(p); by = 0; show(boat, p, 0, 0, 0.04 * Math.sin(t * 1.4) * k); if (t > 3.2 && t < 10.6) { const a = X.wpos(s, [C.at[0], C.at[1] + 4.6, (s.B / 2 + 1.4) * sd]); l1.line(a.clone().add(V(2, 0, 0)), p.clone().add(V(2, 0.8, 0)), 0); l2.line(a.clone().add(V(-2, 0, 0)), p.clone().add(V(-2, 0.8, 0)), 0); } else { l1.hide(); l2.hide(); } }
      else {
        l1.hide(); l2.hide(); const p = route(run), q = route(Math.min(1, run + 0.01)).sub(route(Math.max(0, run - 0.01))), v = (p.distanceTo(bp)) / Math.max(dt, 1e-3); if (run < 0.985) { const want = Math.atan2(-q.z, q.x); by += Math.atan2(Math.sin(want - by), Math.cos(want - by)) * (1 - Math.exp(-dt * 4)); } else by += (0.03 - by) * (1 - Math.exp(-dt * 2)); bp.copy(p); const f = ss(4, 14, v); wob += dt * 7;
        float(boat, p.clone().setY(0.46 + 0.12 * f + 0.22 * f * Math.max(0, Math.sin(wob))), by, 7, bq); boat.rotateZ(dt ? 0.08 * f * 0.25 : 0);
        const c = V(Math.cos(by), 0, -Math.sin(by)); for (let n = dt * 90 * f; n > Math.random(); n--) { const m = Math.random() < 0.5 ? 1 : -1; X.puff(boat.position.clone().addScaledVector(c, rn(-3, 1.4)).addScaledVector(X.side(c), m * 1.1).setY(0.35), c.clone().multiplyScalar(rn(0, 5)).addScaledVector(X.side(c), m * rn(2, 5)).add(V(0, rn(1.5, 3.6), 0)), { life: rn(0.5, 1.1), size: 0.2, grow: 0.9, op: 0.34, shade: 1.25, drag: 0.8, rise: 0, grav: 7 }); }
        for (let n = dt * 60 * f; n > Math.random(); n--) X.puff(boat.position.clone().addScaledVector(c, -4).setY(0.15), V(zz(1), rn(0.2, 1.2), zz(1)), { life: rn(1.2, 2.6), size: 0.4, grow: 1.4, op: 0.3, shade: 1.25, drag: 1, rise: 0, grav: 1.5 });
        if (once(r, "en")) F.snd.burst(320, 120, 12, 0.5);
      }
      boat.updateMatrixWorld(true);
      // ladder and climbers
      const foot = dhow.localToWorld(V(at.x + 1.5, 0.35, -sd * 3.62)); ladder.visible = t > 25.2; if (ladder.visible) { ladder.position.copy(foot); ladder.quaternion.copy(dhow.quaternion); ladder.rotateX(sd * 0.1); }
      const go = [[-5.2, 1.3, 0.6], [2, 1.3, -0.6], [7, 1.75, 0.9], [-0.8, 1.3, -1.6]];
      team.forEach((m, i) => {
        m.visible = boat.visible && t > 5.6; const a = i > 0 && i < 5 ? 26.4 + (i - 1) * 1.9 : 1e9, sit = boat.localToWorld(V(...seat[i])); let p = sit, y = by;
        if (t > a) { const c = ss(a, a + 0.8, t), e = cl((t - a - 0.8) / 2.4), w = ss(a + 3.3, a + 7.5, t), G = go[i - 1]; const f = foot.clone().add(V(0, 0.1, -sd * 0.35)), top = dhow.localToWorld(V(at.x + 1.5, 1.35, -sd * 2.5)), hi = foot.clone().add(V(0, 1.75, -sd * 0.2)); p = sit.clone().lerp(f, c).lerp(hi, e).lerp(top, ss(a + 3, a + 3.5, t)).lerp(dhow.localToWorld(V(...G)), w); y = w > 0 && w < 1 ? Math.atan2(-(G[2] + sd * 2.5), G[0] - at.x - 1.5) : (Math.PI / 2) * -sd; if (w >= 1) y = i * 1.7; }
        m.position.copy(p); m.rotation.y = y;
      });
      if (t > 3 && say(r, "a", "A fast boat goes down with the boarding team.")) X.cut(() => ({ p: X.wpos(s, [C.at[0] + 17, 6.5, (s.B / 2 + 15) * sd]), t: boat.position.clone().add(V(-1, 0.5, 0)), f: 46 }));
      if (t > 11.6 && say(r, "b", "The helicopter keeps watch from above while they cross.")) { let e = null; X.cut((dt) => { const c = V(Math.cos(by), 0, -Math.sin(by)); e = e ? e.lerp(c, 1 - Math.exp(-dt * 3)).normalize() : c; return { p: boat.position.clone().addScaledVector(e, -13).addScaledVector(X.side(e), 4).add(V(0, 4.2, 0)), t: boat.position.clone().addScaledVector(e, 14).add(V(0, 1, 0)), f: 52 }; }); }
      if (t > 22 && say(r, "c", "They come in from behind, where few people look.")) X.cut(() => ({ p: D.clone().add(V(-19, 6.5, -sd * 21)), t: D.clone().add(V(-1, 1.8, -sd * 1.5)), f: 44 }));
      if (t > 26.4 && say(r, "d", "A light ladder hooks over the side, and up they go.")) X.cut(() => ({ p: D.clone().add(V(6.5, 4.6, -sd * 13)), t: D.clone().add(V(-1.6, 1.7, -sd * 2)), f: 42 }));
      if (t > 35.5 && say(r, "e", "They check the papers, the crew and the cargo. Most boats are fine and sail on.")) { const a0 = t; X.cut(() => { const a = -sd * (0.9 + (r.t - a0) * 0.06); return { p: D.clone().add(V(Math.cos(a) * 44, 15, Math.sin(a) * 44)), t: D.clone().add(V(0, 4, 0)), f: 46 }; }); }
      if (t > 44) X.finish();
    };
    F.ui();
  }

  // ---------------------------------------------------------------- panel
  const p = (t) => el("p", { className: "dim", textContent: t });
  const el = (tag, props = {}, ...kids) => { const { on, attr, ...q } = props, e = Object.assign(document.createElement(tag), q); if (on) e.onclick = on; for (const k in attr || {}) e.setAttribute(k, attr[k]); e.append(...kids.flat().filter((x) => x != null && x !== false)); return e; };
  const KEYS = /^(ras|vert|resc|mine|board)$/;
  Object.defineProperty(O, "on", { get: () => !!(X && W.on && KEYS.test(X.run()?.k)) });
  O.panel = (s, e) => {
    if (!F || F.st.view !== "ship" || (F.st.env === "under" && !W.on)) return null;
    const id = e.id, L = []; let txt = null, src = null;
    const b = (n, f) => el("button", { type: "button", textContent: n, on: f, disabled: !!F.st.busy });
    if (RIG[id]) { L.push(b("Refuel at sea", ras), s.pad ? b("Loads by helicopter", vertrep) : null); txt = "Vulcano has two stations on each side, so she can supply two ships at once."; if (id === "etna") txt = "She can supply a ship on each side at once."; src = id === "vulcano" ? SRC.ras : null; }
    if (SUBRESCUE[id]) { L.push(b("Rescue a submarine crew", rescue)); txt = SUBRESCUE[id].txt; src = SRC[id]; }
    if (MINES[id]) { L.push(b("Clear a mine", clearMine)); txt = MINES[id].txt; src = SRC.gaeta; }
    if (BOARD[id] && s.pad) { L.push(b("Board a suspect boat", board)); txt = "Boarding teams check boats for smuggled people, drugs and weapons."; }
    if (!L.length) return null;
    const sel = (k, name) => el("label", {}, el("span", { textContent: name }), (() => { const o = el("select", {}, [["", "Nobody"], ...GUESTS.filter((g) => g !== pick[k === "p" ? "s" : "p"]).map((g) => [g, F.data[g].n])].map(([v, n]) => el("option", { value: v, textContent: n, selected: v === (pick[k] || "") }))); o.onchange = () => { pick[k] = o.value; F.ui(); }; return o; })());
    const now = O.on, own = !W.KIT[id] || now, tog = (n, on, f) => el("button", { type: "button", textContent: n, className: "sw", on: () => { f(); F.ui(); }, attr: { "aria-pressed": on } });
    return el("section", { className: "fw fro" + (own ? "" : " ln") }, el("h3", { textContent: "At work" }),
      RIG[id] && !W.on ? el("div", { className: "frs" }, sel("p", "Port side"), sel("s", "Starboard side")) : null,
      el("div", { className: "acts" }, W.on && own ? el("button", { type: "button", className: "go", textContent: "Stop", on: () => { W.stop(); F.goTo(F.goal()); F.ui(); } }) : null, L),
      own ? el("div", { className: "acts tg" }, tog("Follow the action", X.opt.follow, () => { X.opt.follow = !X.opt.follow; if (!X.opt.follow) W.free(); }), tog("Slow motion", X.opt.slow, () => (X.opt.slow = !X.opt.slow)), tog("Sound", F.snd.on, () => (F.snd.on ? F.snd.stop() : F.snd.start()))) : null,
      txt ? p(txt) : null, src ? el("p", { className: "dim" }, "Sources: ", ...src.flatMap((x, i) => [i ? ", " : "", el("a", { href: x[1], target: "_blank", rel: "noopener", textContent: x[0] })])) : null);
  };
  function boot() {
    W = window.FRW; X = W.X; F = window.fr; T = F.T; V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
    document.head.append(el("style", { textContent: ".fro.ln{border-bottom:1px solid var(--line);margin-bottom:14px!important;padding-bottom:4px}.frs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:2px 0 10px}.frs label{display:block;font-size:14px;color:var(--dim)}.frs span{display:block;margin-bottom:3px}.frs select{width:100%;min-height:40px;font:inherit;font-size:16px;color:var(--ink);background:rgba(255,255,255,.08);border:1px solid var(--line);border-radius:6px;padding:4px 6px}.frs option{color:#111}" }));
    Object.assign(O, { ras, vertrep, rescue, clearMine, board, pick, RIG, SUBRESCUE, MINES, BOARD, ready: 1 }); F.ui();
  }
  (function wait() { window.FRW?.X ? boot() : setTimeout(wait, 60); })();
})();
