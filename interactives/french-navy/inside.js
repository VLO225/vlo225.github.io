/* French Navy in 3D: cutaways, bridges, hangar, dock and control room. By @VLO225
   The models and their light are made by tools/french-navy-models/inside.mjs. Needs extras.js. */
(() => {
  const X = window.FRX, $ = (s) => document.querySelector(s), PI = Math.PI;
  // cut: s = side that is taken away, look: name, text, point on the cut, distance. air: name, x, y, z, turn
  // rooms: f = floor, eye = eye height, spots: name, x, z, turn from the bow to starboard, up or down
  const RAF = (l) => l.map(([x, z, r]) => ["rafale", x, 7.77, z, r]);
  const VIEW = {
    cdg: {
      cut: { n: "Cutaway", s: -1, box: null, t: "The port side is taken away. Sizes of the hangar, the lifts and the hospital are published, and so are the engines. The order of the smaller rooms is our own simple version, and the ammunition rooms are left out.",
        look: [["Hangar", "138 m long, 29 m wide and 6.1 m high. The orange door in the middle closes to stop a fire from spreading. Two lifts on the far side take aircraft up.", [112, 10.8, 0], 46], ["Reactors", "Two K15 reactors heat water into steam. Their real rooms are secret, so these are plain shapes.", [126, -1, 0], 40], ["Turbines and gears", "The steam turns two sets of turbines, 61 MW together. Gears slow that down for the two shafts and their propellers.", [94, -1.2, 0], 30], ["Hospital", "620 m² with two operating theatres.", [112, 6.3, 0], 22], ["Kitchens and food stores", "The ship carries food for about 45 days, for up to 1,950 people.", [36, 6.2, 0], 24], ["Mess", "Where the crew eats.", [74, 6.2, 0], 20], ["Cabins", "Most of the crew sleeps in small cabins with bunks above each other.", [196, 8, 0], 24], ["Decks under the flight deck", "Workshops, operations rooms and pilots’ rooms. The two orange tubes at the front belong to the bow catapult.", [150, 15.6, 0], 32]],
        air: RAF([[60, 5.6, 0.1], [77, 5.6, 0.1], [94, 5.6, 0.1], [115, 5.6, 0.1], [147, 5.6, 0.1], [164, 5.6, 0.1]]).concat([["caiman_folded", 180, 7.77, 6, 0.1]]) },
      bridge: { n: "Bridge", f: 26.86, eye: 1.68, b: [168.8, 182.2, 10.8, 25.1], sky: 1, box: [[168, 26.6, 9.9], [183.2, 29.75, 26]], t: "The bridge of Charles de Gaulle, after photos. Grey desks, black chairs, dark green posts and windows all round. The island stands to starboard, so the flight deck is on the left. The pictures on the screens are ours.",
        spots: [["Behind the helm", 175.2, 17.9, 0, -0.06], ["Port windows", 177.2, 11.35, -1.25, -0.22], ["Front windows", 180.9, 18.4, 0, -0.12], ["Looking across", 180.4, 24.3, -2.3, -0.1], ["Chart table", 171.7, 15.9, 0.35, -0.12]] },
      hangar: { n: "Hangar", f: 7.77, eye: 1.7, b: [50.6, 187.4, -13.9, 13.9], sky: 1, lamp: 1, box: [[50, 7.4, -15.2], [188, 14.2, 15.2]], c: 0.2, t: "4,600 m² for aircraft that are being repaired or kept out of the weather. The yellow frames are the two lifts. How the aircraft are parked is our choice.",
        spots: [["Aft end", 52.5, 0, 0, -0.02], ["Aft lift", 66, -1, 1.35, 0.02], ["Fire door", 100.5, 0, 0, 0], ["Forward lift", 124, 1, 1.1, 0.02], ["Forward end", 184, 9.5, 3.4, -0.05]],
        air: RAF([[60.5, -8.2, 0.5], [77, -8.2, 0.5], [93.5, -8.2, 0.5], [79, 7, -0.35], [95, 7, -0.35], [115, -8, 0.5], [131, -8, 0.5], [147, -8, 0.5], [149, 7, -0.35], [165, 7, -0.35]]).concat([["caiman_folded", 166, 7.77, -8, 0.15], ["caiman_folded", 181, 7.77, -6.5, 0.15]]) },
    },
    mistral: {
      cut: { n: "Cutaway", s: -1, box: [[-3, 0.1, -9], [61, 8.7, 9]], t: "The port side is taken away. Sizes of the dock, the hangar, the vehicle decks and the hospital are published. The order of the smaller rooms is our own simple version, and the ammunition rooms are left out.",
        look: [["Dock", "57.5 m long, 15.4 m wide and 8.2 m high. The ship takes on water until the floor is flooded, and landing craft swim out through the stern.", [30, 4.2, 0], 34], ["Helicopter hangar", "1,800 m², with room for 16 helicopters. The big lift is at the stern.", [45, 17.4, 0], 40], ["Vehicle decks", "2,650 m² on two decks, joined by ramps. About 60 armoured vehicles fit.", [84, 8.4, 0], 36], ["Hospital", "69 beds and two operating theatres, about as much as the hospital of a small town.", [108, 16.1, 0], 22], ["Command centre", "850 m² with desks for 150 people, to lead a whole operation from the ship.", [108, 19.2, 0], 22], ["Engine rooms", "Diesel engines make electricity for the whole ship: three large ones and a small one.", [96, -1.2, 0], 30], ["Electric pods", "There are no long shafts. Motors hang under the stern in two pods that turn all the way round.", [13, -1.6, 0], 22], ["Cabins", "For about 220 crew and up to 900 troops.", [150, 14.6, 0], 26]],
        air: [["caiman_folded", 27, 14.72, 6.3, 0.1], ["caiman_folded", 44, 14.72, 6.3, 0.1], ["caiman_folded", 61, 14.72, 6.3, 0.1], ["caiman_folded", 78, 14.72, 6.3, 0.1]] },
      bridge: { n: "Bridge", f: 29.05, eye: 1.66, b: [128.7, 138.2, 6.8, 15.6], sky: 1, box: [[127.6, 28.8, 5.7], [139.3, 32, 16.7]], t: "The bridge of the Mistral class, after photos taken on Dixmude. A small wooden wheel steers the 21,500-tonne ship. The pictures on the screens are ours.",
        spots: [["Behind the wheel", 130.9, 10.35, 0.12, -0.08], ["Front windows", 137.0, 11.17, 0, -0.16], ["Port side", 135.4, 8.5, -1.0, -0.12], ["Chart table", 131.6, 14.6, -0.25, -0.12], ["Looking aft", 134.6, 10.4, 2.75, -0.1]] },
      dock: { n: "Dock", f: 5.0, eye: 1.7, b: [5, 58, -7.5, 7.5], sky: 1, lamp: 1, box: [[-6, 0.1, -9], [61, 8.7, 9]], c: 0.12, open: 1, t: "Two CTM landing craft wait on the dry floor, each 23.8 m long. The walkway runs along both sides. In the real ship the floor is flooded before they leave.",
        spots: [["Forward end", 55, 7.15, 3.36, -0.18], ["Beside the craft", 34, 7.15, 3.6, -0.35], ["Stern door", 8, 7.15, -0.32, -0.25], ["Other side", 48, -7.15, -2.75, -0.25]] },
    },
    suffren: {
      cut: { n: "Cutaway", s: 1, box: null, t: "The starboard side is taken away. The order of the rooms follows the builder’s published cutaway drawing. Reactor, machines and equipment are plain shapes, because their details are secret.",
        look: [["Control room", "Ten desks along both sides, with the captain in the middle. There is no periscope tube, so the room could move down and back from the top of the boat.", [56, 0, 0], 13], ["Reactor", "One K15 reactor, the same family as on Charles de Gaulle. It runs for about ten years on one load of fuel.", [36, -2.6, 0], 14], ["Turbines", "Steam turbines make electricity. At low speed an electric motor drives the boat, which is quieter.", [26, -2.6, 0], 14], ["Shaft and motor", "Turns the pump jet at the stern.", [16.5, -2.6, 0], 13], ["Cabins and mess", "About 65 people live here for up to 70 days. Cabins have six bunks at most.", [71, -2.4, 0], 14], ["Weapon room", "Torpedoes and missiles lie on racks behind the four tubes. Some of the crew sleeps on the deck above.", [84, -2.8, 0], 13], ["Bow sonar", "The main ear of the submarine.", [94.4, -3.4, 0], 11], ["Electronics", "Cabinets for sonar and computers, with batteries below them.", [57, -3.6, 0], 12]], air: [] },
      room: { n: "Control room", f: 0, eye: 1.62, b: [-3.9, 4.4, -2.4, 2.4], alone: 1, lamp: 1, off: [56.9, -1.1, 0], t: "The control room of Suffren, after the few photos and films that the Navy has shown. Ten desks, a big touch table, the captain’s raised seat and two seats for the helm at the front. What the screens show is made up.",
        spots: [["Captain’s place", -2.35, 1.02, -0.18, -0.12], ["At the table", 0.95, 0.75, 3.55, -0.2], ["Port desks", 0.6, -0.86, -1.9, -0.14], ["Helm", 2.55, 0.35, -0.55, -0.15], ["Looking aft", 2.6, 0.6, 3.25, -0.12]] },
    },
  };
  const R = { on: null, k: null, s: null, g: null, c: null, yaw: 0, pit: 0, p: null, fov: 62, keys: new Set(), lx: 0, ly: 0, no: 0, cache: new Map(), look: null, go: null, spot: 0 };
  const isRoom = () => R.on && R.k !== "cut";

  // ---------------------------------------------------------------- pictures on the screens: 4 x 4 tiles
  const N = 1024, Q = N / 4; let cv, g, tex, clock = 0, last = 0;
  const seed = (a) => () => ((a = (a * 16807) % 2147483647) / 2147483647);
  function tile(i, f) { const x = (i % 4) * Q, y = (i >> 2) * Q; g.save(); g.beginPath(); g.rect(x, y, Q, Q); g.clip(); g.translate(x, y); f(); g.restore(); }
  const fill = (c, ...a) => { g.fillStyle = c; g.fillRect(...(a.length ? a : [0, 0, Q, Q])); }, txt = (s, x, y, c = "#9fd8e8", z = 15) => { g.fillStyle = c; g.font = `600 ${z}px ui-monospace,Menlo,monospace`; g.fillText(s, x, y); };
  const line = (pts, c, w = 2, close) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); close && g.closePath(); g.stroke(); };
  function radar() { tile(0, () => { fill("#03110d"); const c = Q / 2, r = c - 16; g.strokeStyle = "#1c6b4c"; g.lineWidth = 1.5; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(c, c, (r * i) / 4, 0, 7); g.stroke(); } const a = (clock * 2.1) % (2 * PI); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(70,230,150,${0.2 * (1 - i / 26)})`; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r, a - (i + 1) * 0.045, a - i * 0.045); g.fill(); } const q = seed(11); for (let i = 0; i < 13; i++) { const b = q() * 2 * PI, d = r * (0.2 + q() * 0.75), t = (((a - b) % (2 * PI)) + 2 * PI) % (2 * PI); g.fillStyle = `rgba(150,255,190,${1 - t / 7.5})`; g.fillRect(c + Math.cos(b) * d - 3, c + Math.sin(b) * d - 2, 7, 4); } txt("12 nmi", 8, 20, "#55c890", 13); }); }
  function falls() { tile(4, () => { const q = seed(1 + (clock * 9) | 0); g.drawImage(cv, 0, Q, Q, Q - 4, 0, 4, Q, Q - 4); for (let x = 0; x < Q; x += 2) { const v = 0.12 + q() * 0.3 + 0.7 * Math.exp(-(((x - 86 - 9 * Math.sin(clock * 0.13)) / 3) ** 2)) + 0.5 * Math.exp(-(((x - 171 + 14 * Math.sin(clock * 0.07)) / 4) ** 2)); g.fillStyle = `rgb(${(v * 60) | 0},${(v * 235) | 0},${(v * 175) | 0})`; g.fillRect(x, 0, 2, 4); } }); }
  function paint() {
    cv = document.createElement("canvas"); cv.width = cv.height = N; g = cv.getContext("2d"); const q = seed(5); let i;
    radar(); tile(4, () => { for (let y = 0; y < Q; y += 4) for (let x = 0; x < Q; x += 2) { const v = 0.12 + q() * 0.3 + 0.7 * Math.exp(-(((x - 86) / 3) ** 2)) + 0.5 * Math.exp(-(((x - 171) / 4) ** 2)); g.fillStyle = `rgb(${(v * 60) | 0},${(v * 235) | 0},${(v * 175) | 0})`; g.fillRect(x, y, 2, 4); } });
    const coast = [[0, 60], [38, 74], [60, 58], [96, 84], [120, 70], [150, 40], [190, 52], [214, 20], [256, 34]];
    tile(1, () => { fill("#071a2c"); g.fillStyle = "#23402f"; g.beginPath(); g.moveTo(0, 0); coast.forEach((p) => g.lineTo(...p)); g.lineTo(Q, 0); g.fill(); line(coast, "#6f9f7c", 2); for (i = 1; i < 6; i++) { line([[0, i * 43], [Q, i * 43]], "rgba(110,170,210,.18)", 1); line([[i * 43, 0], [i * 43, Q]], "rgba(110,170,210,.18)", 1); } for (i = 0; i < 8; i++) { const x = 24 + q() * 200, y = 96 + q() * 140, b = q() * 7, c = i ? "#5cc6ff" : "#ffd27a"; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, 7); g.stroke(); line([[x, y], [x + Math.cos(b) * 22, y + Math.sin(b) * 22]], c, 2); } });
    const chart = (bg, land, ink) => () => { fill(bg); g.fillStyle = land; g.beginPath(); g.moveTo(0, 0); coast.forEach(([x, y]) => g.lineTo(x, y * 1.4)); g.lineTo(Q, 0); g.fill(); for (let k = 1; k < 5; k++) line(coast.map(([x, y]) => [x, y * 1.4 + k * 22 + 8 * Math.sin(x / 30 + k)]), ink, 1); for (let k = 0; k < 40; k++) txt(String(8 + ((q() * 90) | 0)), q() * 240, 120 + q() * 130, ink, 10); line([[20, 236], [90, 180], [160, 172], [244, 120]], "#c2417c", 3); };
    tile(2, chart("#dbe9ef", "#e8d9a4", "#7d98a8")); tile(11, chart("#123248", "#5b6a3a", "#4f86a6"));
    const table = (c, rows) => () => { fill("#0a1622"); fill(c, 0, 0, Q, 26); for (let r = 0; r < rows; r++) { const y = 46 + (r * (Q - 60)) / rows; for (let k = 0; k < 4; k++) fill(k === 3 && r % 4 === 1 ? "#d9a13c" : "#6fa8c4", 12 + k * 60, y, 18 + q() * 32, 7); line([[8, y + 13], [Q - 8, y + 13]], "rgba(130,170,200,.2)", 1); } };
    tile(3, table("#235a7a", 10)); tile(12, table("#3c6a4a", 7));
    tile(5, () => { fill("#08131c"); txt("HEADING", 16, 38, "#7fa9bd", 18); txt("062.4", 16, 98, "#eafcff", 58); txt("SPEED", 16, 146, "#7fa9bd", 18); txt("14.8", 16, 206, "#9ff0b8", 58); txt("kn", 176, 206, "#7fa9bd", 26); });
    tile(6, () => { fill("#0a141d"); for (i = 0; i < 6; i++) { const h = 60 + q() * 120; fill("#1b2f3d", 18 + i * 38, 40, 22, 180); fill(i === 4 ? "#e0b52c" : "#58c27a", 18 + i * 38, 220 - h, 22, h); } line([[10, 222], [246, 222]], "#7fa9bd", 2); });
    tile(7, () => { fill("#c4c8c4"); fill("#2b3035", 10, 40, 176, 150); for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) fill("#50585e", 14 + x * 15.6, 46 + y * 28.5, 12.6, 23); fill("#2b3035", 200, 74, 44, 60); g.fillStyle = "#8b1f1f"; g.beginPath(); g.arc(222, 104, 15, 0, 7); g.fill(); });
    tile(8, () => { fill("#b9bdb7"); for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const c = ["#2f363b", "#2f363b", "#3d8c57", "#2f363b", "#c0392b", "#d9a92e", "#e9e9e2"][(q() * 7) | 0]; fill("#7f8682", 14 + x * 40, 18 + y * 47, 28, 32); fill(c, 17 + x * 40, 21 + y * 47, 22, 22); } });
    tile(9, () => { fill("#aeb3ae"); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const a = 66 + x * 124, b = 66 + y * 124; g.fillStyle = "#23292d"; g.beginPath(); g.arc(a, b, 54, 0, 7); g.fill(); g.fillStyle = "#f1f1ea"; g.beginPath(); g.arc(a, b, 46, 0, 7); g.fill(); for (let k = 0; k < 12; k++) line([[a + Math.cos(k * 0.524) * 36, b + Math.sin(k * 0.524) * 36], [a + Math.cos(k * 0.524) * 44, b + Math.sin(k * 0.524) * 44]], "#333", 3); const w = q() * 6; line([[a, b], [a + Math.cos(w) * 34, b + Math.sin(w) * 34]], "#b03a2e", 5); } });
    tile(10, () => { fill("#04141a"); g.save(); g.beginPath(); g.arc(128, 128, 108, 0, 7); g.clip(); fill("#2d7fb8", 0, 0, Q, 134); fill("#6b5230", 0, 134, Q, 130); line([[0, 134], [Q, 134]], "#fff", 3); g.restore(); line([[70, 128], [112, 128], [128, 142], [144, 128], [186, 128]], "#ffd27a", 5); });
    tile(13, () => { fill("#050b10"); [["112", "#ffb347"], ["087", "#9ff0b8"], ["24.6", "#eafcff"]].forEach(([t, c], k) => txt(t, 24, 76 + k * 72, c, 62)); });
    tile(14, () => { fill("#071420"); line([[16, 140], [30, 118], [96, 116], [102, 92], [142, 92], [148, 116], [226, 118], [242, 134], [226, 156], [30, 158]], "#6fd0ff", 3, 1); for (i = 1; i < 6; i++) line([[16 + i * 38, 118], [16 + i * 38, 157]], "#3c7f9f", 2); for (i = 0; i < 6; i++) fill(i === 3 ? "#e0b52c" : "#4fbf76", 24 + i * 37, 190, 26, 12); txt("ALL CLOSED", 60, 60, "#9ff0b8", 20); });
    tile(15, () => { const s = g.createLinearGradient(0, 0, 0, 130); s.addColorStop(0, "#6f8ea6"); s.addColorStop(1, "#cfdbe0"); fill(s, 0, 0, Q, 130); const w = g.createLinearGradient(0, 130, 0, Q); w.addColorStop(0, "#5f7f8d"); w.addColorStop(1, "#1d3644"); fill(w, 0, 130, Q, 126); for (i = 0; i < 70; i++) fill("rgba(210,230,235,.25)", q() * Q, 134 + q() * 118, 6 + q() * 26, 1.5); line([[128, 40], [128, 216]], "rgba(20,30,34,.7)", 1.5); line([[40, 128], [216, 128]], "rgba(20,30,34,.7)", 1.5); txt("BRG 214", 12, 24, "#132028", 17); });
    const T = fr.T; tex = new T.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; return tex;
  }

  // ---------------------------------------------------------------- materials: light comes from the bake
  let U, MAT;
  function mats() {
    if (MAT) return MAT; const T = fr.T; paint(); U = { uSk: { value: new T.Vector3() }, uLm: { value: new T.Vector3() }, uSc: { value: 1 } };
    const mk = (o, map) => { const m = new T.MeshBasicMaterial({ vertexColors: true, ...o }); m.customProgramCacheKey = () => "in" + map; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, { tx: { value: tex } });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 _bake;varying vec4 vB;varying vec3 vN,vP;varying vec2 vT;").replace("#include <begin_vertex>", `#include <begin_vertex>\nvB=_bake;vN=mat3(modelMatrix)*normal;vP=(modelMatrix*vec4(position,1.)).xyz;${map ? "vT=uv;" : "vT=vec2(0.);"}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec4 vB;varying vec3 vN,vP;varying vec2 vT;uniform vec3 uSk,uLm;uniform sampler2D tx;").replace("#include <color_fragment>", `vec3 cc=vColor.rgb*vColor.rgb;${map ? "cc=texture2D(tx,vT).rgb*.8;" : ""}vec3 LL=vB.x*vB.x*2.*uSk+vB.y*vB.y*2.*uLm;vec3 V=normalize(cameraPosition-vP),Nn=normalize(vN);if(dot(Nn,V)<0.)Nn=-Nn;float sm=1.-vB.z,fr=.04+.96*pow(1.-max(dot(Nn,V),0.),5.);diffuseColor.rgb=cc*LL*(1.-.6*vB.w)+LL*(fr*sm*sm*1.3+vB.w*(.18+.3*max(reflect(-V,Nn).y,0.)));`); }; return m; };
    const lamp = new T.MeshBasicMaterial({ color: 0xffffff }), scr = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide });
    return (MAT = { P: mk({}, 0), B: mk({}, 1), S: scr, L: lamp, G: new T.MeshBasicMaterial({ color: "#9fc6d8", transparent: true, opacity: 0.045, depthWrite: false, side: T.DoubleSide }) });
  }
  let drop; function backdrop() {
    if (drop) return drop; const T = fr.T; drop = new T.Mesh(new T.SphereGeometry(4000, 32, 20), new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.BackSide, depthWrite: false, uniforms: { a: { value: 1 } }, vertexShader: "out vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "precision highp float;in vec3 d;out vec4 o;uniform float a;void main(){float h=normalize(d).y;vec3 c=mix(vec3(.035,.068,.105),vec3(.012,.026,.045),smoothstep(-.05,.75,abs(h-.02)));o=vec4(c*a,1.);}" }));
    drop.renderOrder = -50; drop.frustumCulled = false; fr.scene.add(drop); return drop;
  }

  // ---------------------------------------------------------------- where one can stand
  function grid(o, c) {
    const [x0, x1, z0, z1] = c.b, k = c.c || 0.1, w = Math.ceil((x1 - x0) / k) + 1, h = Math.ceil((z1 - z0) / k) + 1, a = new Uint8Array(w * h), v = [0, 1, 2].map(() => new fr.T.Vector3()), lo = c.f + 0.22, hi = c.f + c.eye;
    o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), M = new fr.T.Matrix4();
    o.traverse((m) => { if (!m.isMesh || m.userData.air) return; M.multiplyMatrices(inv, m.matrixWorld); const P = m.geometry.attributes.position, I = m.geometry.index; for (let i = 0; i < I.count; i += 3) { v.forEach((q, j) => q.fromBufferAttribute(P, I.getX(i + j)).applyMatrix4(M)); const ya = Math.min(v[0].y, v[1].y, v[2].y), yb = Math.max(v[0].y, v[1].y, v[2].y); if (yb < lo || ya > hi) continue; const n = Math.min(60, Math.ceil(Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0])) / (k * 0.8)) || 1);
      for (let s = 0; s <= n; s++) for (let t = 0; t <= n - s; t++) { const A = s / n, B = t / n, C = 1 - A - B, y = v[0].y * A + v[1].y * B + v[2].y * C; if (y < lo || y > hi) continue; const X1 = Math.round((v[0].x * A + v[1].x * B + v[2].x * C - x0) / k), Z1 = Math.round((v[0].z * A + v[1].z * B + v[2].z * C - z0) / k); if (X1 >= 0 && Z1 >= 0 && X1 < w && Z1 < h) a[Z1 * w + X1] = 1; } } });
    const r = Math.max(1, Math.round((c.f === 0 ? 0.12 : 0.17) / k)); return (x, z) => { const i = Math.round((x - x0) / k), j = Math.round((z - z0) / k); if (i < 0 || j < 0 || i >= w || j >= h) return false; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) if (p * p + q * q <= r * r && a[(j + q) * w + i + p] && i + p >= 0 && i + p < w && j + q >= 0 && j + q < h) return false; return true; };
  }

  // ---------------------------------------------------------------- open and close
  const wait = (t) => { const w = $("#wait"); w.hidden = !t; if (t) $("#wait b").textContent = t; };
  async function load(id, k) {
    const key = id + "_" + k; let o = R.cache.get(key); if (o) return o;
    for (const [q, v] of R.cache) if (!q.startsWith(id + "_")) { v.removeFromParent(); v.traverse((m) => m.isMesh && !m.userData.air && m.geometry.dispose()); R.cache.delete(q); }
    const M = mats(), gl = await fr.load(`inside/${key}.glb`), c = VIEW[id][k]; o = new fr.T.Group(); o.add(gl.scene);
    gl.scene.traverse((m) => { if (!m.isMesh) return; m.material = M[m.material.name] || M.P; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; if (m.material === M.G) m.renderOrder = 30; });
    if (c.off) o.position.set(...c.off);
    const s = fr.by[id], own = { ...s.own, uCut: { value: 0 }, uBox: { value: [new fr.T.Vector3(), new fr.T.Vector3()] } };
    for (const [n, x, y, z, r] of c.air || []) { const a = await fr.air(n, { ...s, own }); a.traverse((m) => { if (m.isMesh) { m.userData.air = 1; m.castShadow = false; } }); a.position.set(x, y, z); a.rotation.y = r; o.add(a); }
    R.cache.set(key, o); return o;
  }
  async function open(k, spot) {
    const D = fr.st, id = D.id, c = VIEW[id]?.[k]; if (!c || D.view !== "ship") return;
    if (R.on && R.k === k) { spot == null ? leave() : stand(spot); return; }
    const s = fr.by[id]; X.parts.forEach((p) => p.drop?.()); fr.mode(null); fr.stopOp(1); if (s.sub && D.depth !== "up") fr.setDepth("up"); if (D.env === "under") fr.setEnv("sea");
    const n = ++R.no; wait(k === "cut" ? "Opening the hull" : "Going inside"); let o; try { o = await load(id, k); } catch (e) { console.error(e); wait(); if (n === R.no) fr.toast("The inside could not be loaded. Check the connection and try again."); return; }
    wait(); if (n !== R.no || fr.by[D.id] !== s || D.view !== "ship") return; stop(1);
    Object.assign(R, { on: c, k, s, g: o, look: null, keep: { P: null, near: fr.cam.near, fov: fr.cam.fov, open: s.open, time: D.time } }); X.on = 1; D.part = null; D.air = null; s.hi([]); D.orbit = 0; fr.ctl.autoRotate = false;
    s.root.add(o); if (c.box) { R.keep.box = s.own.uBox.value.map((v) => v.clone()); c.box.forEach((b, i) => s.own.uBox.value[i].set(...b)); }
    if (c.open && s.doors.length) s.open = true;
    if (k === "cut" || c.alone) {
      D.env = "stage"; fr.ctl.maxPolarAngle = PI * 0.97; fr.scene.children[0].visible = false; backdrop().visible = true; drop.material.uniforms.a.value = c.alone ? 0 : 1;
      R.keep.P = { ...fr.P }; Object.assign(fr.P, { az: k === "cut" ? (c.s < 0 ? -62 : 62) : 62, el: 40, sun: [2.3, 2.2, 2.05], amb: [0.42, 0.46, 0.52], hz: 9e4, hc: [0.05, 0.09, 0.14], exp: 1.02, vig: 0.22, con: 0.18, night: 0, wet: 0, disc: 0 });
    }
    if (k === "cut") { s.setCut(true); s.own.uCut.value = c.s < 0 ? 2 : 1; whole(1); }
    else { if (c.alone) { R.keep.vis = s.root.children.filter((q) => q !== o && q.visible); R.keep.vis.forEach((q) => (q.visible = false)); } fr.ctl.enabled = false; fr.cam.near = 0.06; o.userData.free ??= grid(o, c); R.fov = innerWidth < 820 ? 72 : 62; R.p = new fr.T.Vector3(); stand(spot || 0, 1); }
    document.body.classList.toggle("inr", k !== "cut"); hud(); fr.retag(); fr.ui(); fr.hash();
  }
  function stop(quiet) {
    R.no++; if (!R.on) return; const { s, g: o, on: c, keep: e } = R; s.setCut(false); s.own.uCut.value = 0; o.removeFromParent(); e.vis?.forEach((q) => (q.visible = true)); if (e.box) e.box.forEach((v, i) => s.own.uBox.value[i].copy(v)); if (c.open) s.open = e.open;
    if (fr.st.env === "stage") { fr.st.env = "sea"; fr.ctl.maxPolarAngle = PI * 0.497; } if (drop) drop.visible = false; fr.scene.children[0].visible = true;
    if (e.P) { if (fr.st.time === e.time) Object.assign(fr.P, e.P); else fr.setTime(fr.st.time); }
    fr.cam.near = e.near; fr.cam.fov = e.fov; fr.cam.up.set(0, 1, 0); fr.cam.updateProjectionMatrix(); fr.ctl.enabled = true; R.on = R.s = R.g = null; R.keys.clear(); R.lx = R.ly = 0; X.on = 0; document.body.classList.remove("inr"); hud(); if (!quiet) fr.retag();
  }
  function leave() { stop(); fr.goTo(fr.goal(), true); fr.ui(); fr.hash(); }
  const wide = () => innerWidth <= 820 ? 1.7 : 1;
  function see(p, d, now) { const c = R.on, x = R.s.root.localToWorld(new fr.T.Vector3(...p)), dir = new fr.T.Vector3(-0.16, 0.13, c.s).normalize(); fr.goTo({ p: x.clone().addScaledVector(dir, d), t: x, fov: 34 }, now); }
  function whole(now) { const c = R.on; R.look = null; fr.st.cam = c.s < 0 ? "port" : "stbd"; const L = R.s.L, v = fr.view(), as = v.w / v.h; see([L / 2, R.s.sub ? -2 : 6, 0], (L * 0.7) / (Math.tan((17 * PI) / 180) * Math.max(Math.min(as, 2.2), 0.4)) , now); if (!now) fr.ui(); }
  function lookAt(i) { const l = R.on.look[i]; R.look = i; see(l[2], l[3] * wide()); fr.ui(); }
  function stand(i, now) { const [, x, z, y, p] = R.on.spots[i]; R.spot = i; const c = R.on; if (now) { R.p.set(x, c.f + c.eye, z); R.yaw = y; R.pit = p; R.go = null; } else R.go = { t: 0, a: R.p.clone(), b: new fr.T.Vector3(x, c.f + c.eye, z), y0: R.yaw, y1: R.yaw + Math.atan2(Math.sin(y - R.yaw), Math.cos(y - R.yaw)), p0: R.pit, p1: p }; hud(); }

  // ---------------------------------------------------------------- buttons over the picture
  const st = document.createElement("style"); st.textContent = `#ihud{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:3;display:flex;flex-direction:column;gap:6px;align-items:flex-start;max-width:calc(100% - 388px)}#ihud small{background:var(--pan);border-radius:6px;padding:4px 10px;font-size:13.5px}.inr #dock{display:none!important}.inr #c{cursor:grab}.inr #c:active{cursor:grabbing}body:not(.inr) #ihud{bottom:calc(72px + env(safe-area-inset-bottom))}.bare #ihud,.vf #ihud{display:none}
@media(max-width:820px){#ihud{left:8px;right:8px;max-width:none;bottom:calc(216px + env(safe-area-inset-bottom))}body:not(.inr) #ihud{bottom:calc(266px + env(safe-area-inset-bottom))}#ihud .tel{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none}#ihud .tel button{white-space:nowrap;flex:none}#ihud .tel .end{order:-1}#ihud .stick{width:92px;height:92px}#panel.open~#ihud{display:none}#mark{transition:none}}`; document.head.append(st);
  const box = document.createElement("div"); box.id = "ihud"; $("#hud").after(box);
  const touch = matchMedia("(pointer:coarse)").matches;
  function hud() {
    if (!R.on) { box.replaceChildren(); return; } const me = fr.me;
    if (R.k === "cut") { box.replaceChildren(me("div", { className: "tel" }, fr.dt("Whole ship", () => whole()), fr.dt("Close the cutaway", leave, { className: "end" }))); return; }
    const kids = [me("div", { className: "tel" }, R.on.spots.map((q, i) => fr.dt(q[0], () => stand(i), { pressed: R.spot === i })), fr.dt("Leave", leave, { className: "end" })), me("small", { textContent: touch ? "Stick to walk, drag to look around." : "W A S D to walk, drag to look around, wheel to zoom." })];
    if (touch) { const i = me("i"), e = me("div", { className: "stick" }, i); let id = null; const mv = (ev) => { const b = e.getBoundingClientRect(); let a = (ev.clientX - b.left - b.width / 2) / (b.width / 2), c = (ev.clientY - b.top - b.height / 2) / (b.height / 2); const m = Math.max(1, Math.hypot(a, c)); R.lx = a / m; R.ly = c / m; i.style.transform = `translate(${R.lx * 26}px,${R.ly * 26}px)`; }; e.onpointerdown = (ev) => { id = ev.pointerId; e.setPointerCapture(id); mv(ev); }; e.onpointermove = (ev) => ev.pointerId === id && mv(ev); e.onpointerup = e.onpointercancel = () => { id = null; R.lx = R.ly = 0; i.style.transform = ""; }; kids.push(e); }
    box.replaceChildren(...kids);
  }
  { const c = $("#c"); let id = null, x = 0, y = 0; c.addEventListener("pointerdown", (e) => { if (!isRoom() || id != null) return; id = e.pointerId; x = e.clientX; y = e.clientY; c.setPointerCapture(id); }); c.addEventListener("pointermove", (e) => { if (e.pointerId !== id || !isRoom()) return; const k = (R.fov / 62) * (touch ? 0.0055 : 0.0034); R.yaw -= (e.clientX - x) * k; R.pit = Math.max(-1.35, Math.min(1.35, R.pit + (e.clientY - y) * k)); x = e.clientX; y = e.clientY; R.go = null; }); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, (e) => { if (e.pointerId === id) id = null; });
    c.addEventListener("wheel", (e) => { if (isRoom()) { R.fov = Math.max(22, Math.min(80, R.fov * Math.exp(e.deltaY * 0.0011))); e.preventDefault(); } }, { passive: false }); }
  const KEY = /^(w|a|s|d|Shift|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/, kn = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  addEventListener("keydown", (e) => { if (!R.on || e.metaKey || e.ctrlKey || $("#info").open || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) return; const k = kn(e); if (k === "Escape" && fr.st.ui) { leave(); return; } if (isRoom() && KEY.test(k)) { R.keys.add(k); if (k.startsWith("Arrow")) e.preventDefault(); } });
  addEventListener("keyup", (e) => R.keys.delete(kn(e))); addEventListener("blur", () => R.keys.clear());

  // ---------------------------------------------------------------- every frame
  const LIGHT = { day: [[1.35, 1.45, 1.58], 2], gold: [[1.25, 0.88, 0.62], 2], storm: [[1, 1.07, 1.14], 2.1], night: [[0.02, 0.03, 0.05], 0.34] }, now = { s: null, l: 0 };
  function light(dt) {
    const c = R.on, D = fr.st, d = c.sky ? LIGHT[D.time] || LIGHT.day : [[0.9, 0.98, 1.1], 2.1], in_ = c.lamp ? Math.max(d[1], c.alone ? 3.3 : 2.2) : d[1], a = now.s ? 1 - Math.exp(-dt * 2.5) : 1; now.s ??= [0, 0, 0]; d[0].forEach((v, i) => (now.s[i] += (v - now.s[i]) * a)); now.l += (in_ - now.l) * a;
    U.uSk.value.set(...now.s); U.uLm.value.set(now.l, now.l * 0.95, now.l * 0.84); MAT.L.color.setRGB(1, 0.96, 0.88).multiplyScalar(0.08 + now.l * 1.4); MAT.S.color.setScalar(0.45 + Math.min(1.1, now.l * 0.55));
  }
  X.parts.push({
    order: 1,
    cam(dt) {
      if (!isRoom()) return false; const c = R.on, T = fr.T, free = R.g.userData.free, C = fr.cam;
      if (R.go) { const q = R.go; q.t = Math.min(1, q.t + dt / 0.9); const e = q.t * q.t * (3 - 2 * q.t); R.p.lerpVectors(q.a, q.b, e); R.yaw = q.y0 + (q.y1 - q.y0) * e; R.pit = q.p0 + (q.p1 - q.p0) * e; if (q.t >= 1) R.go = null; }
      const k = R.keys, f = (k.has("w") || k.has("ArrowUp") ? 1 : 0) - (k.has("s") || k.has("ArrowDown") ? 1 : 0) - R.ly, r = (k.has("d") || k.has("ArrowRight") ? 1 : 0) - (k.has("a") || k.has("ArrowLeft") ? 1 : 0) + R.lx;
      if (Math.abs(f) + Math.abs(r) > 0.05) { R.go = null; const v = ((c.c ? 2.4 : 1.35) * (k.has("Shift") ? 2 : 1) * Math.min(dt, 0.1)) / Math.max(1, Math.hypot(f, r)), dx = (Math.cos(R.yaw) * f - Math.sin(R.yaw) * r) * v, dz = (Math.sin(R.yaw) * f + Math.cos(R.yaw) * r) * v, x = R.p.x, z = R.p.z, stuck = !free(x, z), n = Math.ceil(Math.hypot(dx, dz) / 0.08); for (let i = 0; i < n; i++) { if (stuck || free(R.p.x + dx / n, R.p.z)) R.p.x += dx / n; if (stuck || free(R.p.x, R.p.z + dz / n)) R.p.z += dz / n; } R.p.x = Math.max(c.b[0], Math.min(c.b[1], R.p.x)); R.p.z = Math.max(c.b[2], Math.min(c.b[3], R.p.z)); }
      R.g.updateWorldMatrix(true, false); const M = R.g.matrixWorld, cp = Math.cos(R.pit), d = new T.Vector3(cp * Math.cos(R.yaw), Math.sin(R.pit), cp * Math.sin(R.yaw)).transformDirection(M); C.position.copy(R.p).applyMatrix4(M); C.up.set(0, 1, 0).transformDirection(M); fr.ctl.target.copy(C.position).addScaledVector(d, 4); C.lookAt(fr.ctl.target); C.fov = R.fov; C.near = 0.06; C.updateProjectionMatrix(); return true;
    },
    step(dt) {
      if (!R.on) { now.s = null; now.l = 0; return; } const D = fr.st; if (D.view !== "ship" || fr.by[D.id] !== R.s || ((R.k === "cut" || R.on.alone) && D.env !== "stage") || (isRoom() && D.env === "under")) { const u = D.env; stop(); if (u === "under") D.env = "under"; return; }
      clock += dt; if (clock - last > 0.16) { last = clock; radar(); falls(); tex.needsUpdate = true; } light(dt);
    },
    pre() { if (drop?.visible) drop.position.copy(fr.cam.position); },
    stop() { if (R.on || R.no) stop(1); }, free() { if (isRoom()) { stop(1); fr.retag(); } },
    tags(s) { if (!R.on) return false; if (R.k === "cut" && fr.st.parts) R.on.look.forEach((l, i) => { const e = fr.me("button", { className: "tag pt", type: "button", textContent: l[0], on: () => lookAt(i) }); $("#tags").append(e); fr.tags().push({ e, s, p: new fr.T.Vector3(...l[2]) }); }); return true; },
    hash: () => (R.on ? "&inside=" + R.k : ""), drop() {},
    panel(s, d) { return R.on ? null : this.box(s, d); },
    box(s, d) {
      const v = VIEW[d.id], me = fr.me; if (!v) return null; const on = R.on, l = on && R.look != null ? on.look[R.look] : null;
      return me("div", { className: "fx" }, me("h3", { textContent: d.g === "sub" ? "Inside the submarine" : "Inside the ship" }), me("div", { className: "acts" }, Object.entries(v).map(([k, c]) => fr.dt(c.n, () => open(k), { pressed: R.k === k && !!on }))),
        l ? me("div", { className: "card" }, me("h3", { textContent: l[0] }), me("p", { textContent: l[1] }), fr.dt("Back to the whole cutaway", () => whole())) : null, on ? me("p", { textContent: on.t }) : null,
        on?.look ? me("div", { className: "parts" }, on.look.map((q, i) => fr.dt(q[0], () => lookAt(i), { pressed: R.look === i }))) : null);
    },
  });
  X.top = (s, d) => (R.on ? X.parts.find((p) => p.box).box(s, d) : null);
  X.inside = open; X.views = VIEW; X.R = R; X.LIGHT = LIGHT;
})();
