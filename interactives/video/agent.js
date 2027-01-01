/* Video mode, part 1: runs inside the page and takes over its clock, so that every frame is drawn on request. @VLO225
   Only loaded with ?video=1. The page's own code is not changed. */
(() => {
  "use strict";
  const real = { raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), now: performance.now.bind(performance) };
  const Q = new URLSearchParams(location.search), DPR = +Q.get("vdpr") || 1.5, EPS = 0.001;
  let T = 1000, TT = 1000, phase = "load", id = 1, q = new Map(), pending = 0, seed = 7, err = 0;
  const timers = new Map();
  /* clock */
  window.requestAnimationFrame = (f) => { q.set(++id, f); return id; };
  window.cancelAnimationFrame = (i) => q.delete(i);
  performance.now = () => T;
  const D0 = 1.8e12; Date.now = () => D0 + Math.round(T);
  const add = (f, ms, a, every) => { timers.set(++id, { f: typeof f === "function" ? f : () => {}, t: TT + Math.max(0, +ms || 0), a, every: every ? Math.max(4, +ms || 0) : 0 }); return id; };
  window.setTimeout = (f, ms, ...a) => add(f, ms, a); window.setInterval = (f, ms, ...a) => add(f, ms, a, 1);
  window.clearTimeout = window.clearInterval = (i) => timers.delete(i);
  window.requestIdleCallback = (f) => add(() => f({ didTimeout: false, timeRemaining: () => 10 }), 1, []); window.cancelIdleCallback = (i) => timers.delete(i);
  const runTimers = () => { const due = [...timers].filter(([, x]) => x.t <= TT).sort((a, b) => a[1].t - b[1].t || a[0] - b[0]); for (const [i, x] of due) { if (!timers.has(i)) continue; if (x.every) x.t = TT + x.every; else timers.delete(i); try { x.f(...x.a); } catch (e) { oops(e); } } };
  Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const oops = (e) => { if (err++ < 5) console.error("video mode:", e); };
  Object.defineProperty(document, "hidden", { get: () => false }); Object.defineProperty(document, "visibilityState", { get: () => "visible" });
  Object.defineProperty(window, "devicePixelRatio", { get: () => 2, configurable: true });
  /* files still on their way */
  const count = (p) => { pending++; const done = () => { pending--; }; p.then(done, done); return p; };
  const F = window.fetch; window.fetch = (...a) => count(F.apply(window, a));
  for (const k of ["arrayBuffer", "blob", "json", "text"]) { const o = Response.prototype[k]; Response.prototype[k] = function () { return count(o.call(this)); }; }
  const cib = window.createImageBitmap; if (cib) window.createImageBitmap = (...a) => count(cib.apply(window, a));
  const once = (max) => { pending++; let d = 0; const f = () => { if (!d) { d = 1; pending--; } }; if (max) real.st(f, max); return f; };
  const SD = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src"); Object.defineProperty(HTMLImageElement.prototype, "src", { ...SD, set(v) { if (v) { const f = once(30000); this.addEventListener("load", f, { once: true }); this.addEventListener("error", f, { once: true }); } SD.set.call(this, v); } });
  const PM = Worker.prototype.postMessage, wq = new WeakMap(); Worker.prototype.postMessage = function (...a) { let l = wq.get(this); if (!l) { wq.set(this, (l = [])); this.addEventListener("message", () => l.shift()?.()); } l.push(once(8000)); return PM.apply(this, a); };
  /* keep the picture, so that it can be copied into the clip */
  const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return gc.call(this, k, /webgl/.test(k) ? { ...o, preserveDrawingBuffer: true } : o); };
  /* renderer and camera: three.js tells its dev tools about both */
  let gl = null, cam = null, target = null, best = null, own = null, menus = false, deep = 0, world = null, nt = 0;
  const dev = new EventTarget(); window.__THREE_DEVTOOLS__ = dev;
  dev.addEventListener("observe", (e) => {
    const r = e.detail; if (!r?.isWebGLRenderer && !(r?.domElement && r?.setPixelRatio)) return; queueMicrotask(() => hook(r)); hook(r);
  });
  function hook(r) {
    if (!r.render || r.render.__v) return; const R0 = r.render, P0 = r.setPixelRatio; if (!P0) return;
    r.setPixelRatio = (v) => P0.call(r, r.domElement.isConnected || !gl || gl === r ? DPR : v);
    const S0 = r.setSize; r.setSize = (w, h, s) => { if (r.__s === w + "x" + h) return; r.__s = w + "x" + h; S0.call(r, w, h, s); };
    r.render = function (scene, c) {
      if (c?.isPerspectiveCamera && !deep) { // water reflections are drawn inside the main picture: not our camera
        if (c === cam || !cam) world = scene; const t = r.getRenderTarget(), a = t ? t.width * t.height : r.domElement.width * r.domElement.height;
        if (!best || a > best.a * 1.01) best = { a, c, r };
        if (c === cam && own) place();
      }
      deep++; try { return R0.call(r, scene, c); } finally { deep--; }
    }; r.render.__v = 1;
  }
  function setCam(c) {
    if (c === cam) return; cam = c; const L0 = c.lookAt; target = null; let first = 1;
    c.lookAt = function (x, y, z) { if (x?.isVector3) target = x; else if (typeof x === "number") target = { x, y, z, set(a, b, d) { this.x = a; this.y = b; this.z = d; } }; return L0.call(this, x, y, z); }; c.__look = (v) => L0.call(c, v.x, v.y, v.z);
    const V0 = c.setViewOffset; c.setViewOffset = function (...a) { return menus ? V0.apply(this, a) : this.clearViewOffset(); };
    if (first && !menus) c.clearViewOffset();
  }
  function place() { cam.position.set(...own.p); cam.up.set(0, 1, 0); if (target?.set) target.set(...own.t); if (own.fov && Math.abs(cam.fov - own.fov) > 1e-6) { cam.fov = own.fov; cam.updateProjectionMatrix(); } cam.__look({ x: own.t[0], y: own.t[1], z: own.t[2] }); cam.updateMatrixWorld(true); }
  /* a weapon scene with "follow" keeps the camera of the page */
  let follow = true; const pageCam = () => follow && !!(window.FRW?.on || window.fr?.op?.());
  let want = null;
  // the navy pages (opened with &test, so their own loop stays off) can move on without drawing, which makes jumps quick
  function tick(ms, draw = true) {
    T += ms; TT = phase === "load" ? TT : TT + ms; runTimers();
    own = want && !pageCam() ? want : null; if (own && cam) place();
    const now = q; q = new Map(); best = null;
    if (navy() && window.fr?.ready && fr.st.view !== "fleet") { const d = Math.min(0.1, ms / 1000), k = d * (window.FRW ? FRW.rate(d) : 1); try { draw ? fr.shot(1, k) : fr.sim(k); } catch (e) { oops(e); } }
    for (const f of now.values()) try { f(T); } catch (e) { oops(e); }
    if (best) { setCam(best.c); gl = best.r; }
    tidy(); if (nt++ % 20 === 0) rulers();
  }
  /* the length rulers of the ship pages: three bars that share one box. They go and come with the labels */
  function rulers() { world?.traverse((g) => { const k = g.children; if (k.length === 3 && k[0].isMesh && k[0].geometry.type === "BoxGeometry" && k.every((m) => m.geometry === k[0].geometry && m.material === k[0].material && m.material.isMeshBasicMaterial)) k.forEach((m) => { m.visible = !!show.labels || menus; }); }); }
  /* what is shown: only the 3D picture, plus labels, captions and the handle when asked for */
  const show = { labels: 0, cap: 0, mark: 1 }, SEL = { labels: "#tags,#labels,html.vf #pins .tag,html.vf #hud", cap: "#cap", mark: "#vmark" }, VM = document.createElement("div"); VM.id = "vmark"; VM.innerHTML = "<b>@VLO225</b><span>vlo225.github.io</span>";
  const css = document.createElement("style"); css.textContent = "html:not(.vmenu) [data-voff]{visibility:hidden!important}html:not(.vmenu) [data-voff] *{visibility:hidden!important}html:not(.vmenu) #cap{left:50%!important;bottom:36px!important;max-width:80vw!important}#vmark{position:fixed;right:22px;top:16px;z-index:2147483000;pointer-events:none;text-align:right;color:rgba(255,255,255,.92);text-shadow:0px 1px 7px rgba(0,0,0,.8);font-family:Inter,Barlow,system-ui,sans-serif}#vmark b{display:block;font-size:24px;line-height:28px;font-weight:700}#vmark span{display:block;font-size:14px;line-height:18px;font-weight:500}.vmenu #vmark{display:none}*,*:before,*:after{transition:none!important;animation-duration:.001s!important}";
  function tidy() {
    if (!css.isConnected && document.head) document.head.append(css); if (!gl || !document.body) return; if (!VM.isConnected) document.body.append(VM);
    const keep = [gl.domElement]; for (const k in SEL) if (show[k]) keep.push(...document.querySelectorAll(SEL[k]));
    const walk = (el) => { for (const c of el.children) { if (/^(SCRIPT|STYLE)$/.test(c.tagName)) continue; const k = keep.includes(c), has = !k && keep.some((x) => c.contains(x)); if (has || k) c.removeAttribute("data-voff"); else if (!c.hasAttribute("data-voff")) c.setAttribute("data-voff", ""); if (has) walk(c); } };
    walk(document.body);
  }
  /* page buttons, by id or by their text */
  const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const PICK = "button,[role=button],input,select,summary", nameOf = (e) => e.id ? "#" + e.id : slug(e.getAttribute("aria-label") || (/^(INPUT|SELECT)$/.test(e.tagName) ? e.closest("label")?.textContent || e.name : e.textContent) || "");
  const keyOf = (e) => { const n = nameOf(e); if (!n) return null; if (n[0] === "#") return n; const same = [...document.querySelectorAll(PICK)].filter((x) => nameOf(x) === n), i = same.indexOf(e); return n + (i > 0 ? "~" + i : ""); };
  const find = (k) => { if (k[0] === "#") return document.getElementById(k.slice(1)); const [n, i] = k.split("~"); return [...document.querySelectorAll(PICK)].filter((x) => nameOf(x) === n)[+i || 0]; };
  const isVal = (e) => e.tagName === "SELECT" || (e.tagName === "INPUT" && !/checkbox|radio|button/.test(e.type));
  let onAct = null;
  addEventListener("click", (e) => { if (!e.isTrusted || !onAct) return; const b = e.target.closest?.(PICK); if (!b || isVal(b)) return; const k = keyOf(b); if (k) onAct(k, (b.getAttribute("aria-label") || b.textContent || k).trim().slice(0, 40)); }, true);
  addEventListener("change", (e) => { if (!e.isTrusted || !onAct || !isVal(e.target)) return; const k = keyOf(e.target); if (k) onAct(k + "=" + e.target.value, (e.target.getAttribute("aria-label") || k) + ": " + e.target.value); }, true);
  const sleep = (ms) => new Promise((r) => real.st(r, ms));
  const seen = (e) => { if (!e || e.hidden) return false; const c = getComputedStyle(e); return c.display !== "none" && +c.opacity > 0.05 && (e.offsetWidth > 0 || e.offsetHeight > 0) && !(c.visibility === "hidden" && !e.closest("[data-voff]")); };
  const busy = () => pending > 0 || ["load", "loading", "wait", "busy", "loading-s"].some((i) => seen(document.getElementById(i))) || !!window.fr?.st?.busy;
  /* let the page finish loading while the clock of the shot stands still */
  async function settle(ok, max = 240000, need = 150) { const t0 = real.now(); let calm = 0, c0 = 0, t = t0; while (real.now() - t0 < max) { const n = real.now(); TT += n - t; t = n; if (phase === "load") tick(EPS, !cam); else runTimers(); if (!busy() && ok()) { if (!calm++) c0 = n; if (calm > 3 && n - c0 > need) return true; } else calm = 0; await sleep(25); } return false; }
  async function press(k) {
    const at = k.indexOf("="), key = at > 0 ? k.slice(0, at) : k; let e; if (!await settle(() => (e = find(key)) && !e.disabled, 45000)) { console.warn("video mode: no button", k); return false; }
    if (at > 0) { e.value = k.slice(at + 1); e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); } else e.click();
    await Promise.resolve(); await settle(() => true, 45000, 500); rulers(); return true;
  }
  /* draw the labels into the clip: they are page text, not part of the 3D picture */
  function paint(ctx, k) {
    ctx.save(); ctx.scale(k, k); ctx.textBaseline = "alphabetic";
    const box = (x, y, w, h, c, r) => { const f = c.backgroundColor, b = parseFloat(c.borderTopWidth) || 0; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); if (!/, 0\)$|transparent/.test(f)) { ctx.fillStyle = f; ctx.fill(); } for (const [s, X, Y, W, H] of [["Top", x, y, w, 0], ["Bottom", x, y + h, w, 0], ["Left", x, y, 0, h], ["Right", x + w, y, 0, h]]) { const v = parseFloat(c["border" + s + "Width"]); if (v && c["border" + s + "Style"] !== "none" && !(b && r)) { ctx.fillStyle = c["border" + s + "Color"]; ctx.fillRect(s === "Right" ? X - v : X, s === "Bottom" ? Y - v : Y, W || v, H || v); } } if (b && r && c.borderTopStyle !== "none") { ctx.strokeStyle = c.borderTopColor; ctx.lineWidth = b; ctx.stroke(); } };
    const mk = show.mark && VM.isConnected ? VM.getBoundingClientRect() : null, under = (r) => mk && r.width > 0 && r.width < 500 && r.right > mk.left - 6 && r.left < mk.right + 6 && r.bottom > mk.top - 4 && r.top < mk.bottom + 4; // labels give way to the mark
    const walk = (el, a, top) => {
      const c = getComputedStyle(el), o = a * +c.opacity; if (c.display === "none" || c.visibility === "hidden" || o < 0.02) return; const r = el.getBoundingClientRect(); if (!top && !VM.contains(el) && !el.closest("#cap") && under(r)) return; ctx.globalAlpha = o;
      if (el instanceof SVGElement) { if (el.tagName !== "svg" && el.getScreenCTM && !/^(g|defs|text)$/.test(el.tagName)) { const m = el.getScreenCTM(), g = (n) => +el.getAttribute(n) || 0; ctx.save(); if (m) ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f); let p = new Path2D(el.tagName === "path" ? el.getAttribute("d") || "" : ""); if (el.tagName === "line") { p.moveTo(g("x1"), g("y1")); p.lineTo(g("x2"), g("y2")); } else if (el.tagName === "circle") p.arc(g("cx"), g("cy"), g("r"), 0, 7); else if (el.tagName === "rect") p.rect(g("x"), g("y"), g("width"), g("height")); else if (/poly/.test(el.tagName)) for (const q of el.points) p.lineTo(q.x, q.y); if (c.fill !== "none" && el.tagName !== "line") { ctx.fillStyle = c.fill; ctx.fill(p); } if (c.stroke !== "none") { ctx.strokeStyle = c.stroke; ctx.lineWidth = parseFloat(c.strokeWidth) || 1; ctx.setLineDash(c.strokeDasharray === "none" ? [] : c.strokeDasharray.split(/[ ,]+/).map(parseFloat)); ctx.stroke(p); } ctx.restore(); } }
      else if (r.width && r.height) box(r.left, r.top, r.width, r.height, c, parseFloat(c.borderTopLeftRadius) || 0);
      for (const s of ["::before", "::after"]) { const p = getComputedStyle(el, s); if (p.content === "none" || p.content === "normal" || p.position !== "absolute") continue; const w = parseFloat(p.width), h = parseFloat(p.height); if (w && h) box(r.left + (parseFloat(p.left) || 0), r.top + (parseFloat(p.top) || 0), w, h, p, 0); }
      for (const n of el.childNodes) {
        if (n.nodeType === 1) { walk(n, o); continue; } if (n.nodeType !== 3 || !n.data.trim()) continue;
        ctx.globalAlpha = o; ctx.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; ctx.fillStyle = c.color; ctx.letterSpacing = c.letterSpacing === "normal" ? "0px" : c.letterSpacing; const sh = /^(rgba?\([^)]*\)) (\S+)px (\S+)px (\S+)px/.exec(c.textShadow); if (sh) { ctx.shadowColor = sh[1]; ctx.shadowOffsetX = sh[2] * k; ctx.shadowOffsetY = sh[3] * k; ctx.shadowBlur = sh[4] * k; }
        const m = ctx.measureText("Mg"), g = document.createRange(), up = c.textTransform === "uppercase"; for (const w of n.data.matchAll(/\S+/g)) { g.setStart(n, w.index); g.setEnd(n, w.index + w[0].length); const b = g.getBoundingClientRect(); if (b.width) ctx.fillText(up ? w[0].toUpperCase() : w[0], b.left, b.top + (b.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); } ctx.shadowColor = "transparent"; ctx.shadowBlur = 0;
      }
    };
    for (const s in SEL) if (show[s]) document.querySelectorAll(SEL[s]).forEach((e) => walk(e, 1, true));
    ctx.restore();
  }
  /* some pages draw a see-through picture over a coloured page: fetch that colour or gradient for the clip */
  async function backdrop(w, h) {
    if (!gl || !gl.getContext().getContextAttributes().alpha) return null; let html = ""; const list = []; for (let e = gl.domElement; e; e = e.parentElement) list.unshift(e);
    for (const e of list) { const c = getComputedStyle(e); if (c.backgroundImage.includes("url(")) continue; html += `<div style="position:absolute;inset:0;background-color:${c.backgroundColor};background-image:${c.backgroundImage.replace(/"/g, "'")}"></div>`; }
    const W = innerWidth, H = innerHeight, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><foreignObject width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${W}px;height:${H}px">${html}</div></foreignObject></svg>`;
    const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); try { await i.decode(); return i; } catch { return null; }
  }
  /* the page's own sound. For a clip it is played into an offline recording that runs on the clock of the shot, so every bang lands on its picture however slowly that was drawn */
  let track = null;
  function sound(len, live) {
    const s = window.fr?.snd; if (!s?.start) return false; const own = (f) => function (...a) { const r = seed; try { return f.apply(this, a); } finally { seed = r; } }; // sound must not change what the scene does
    for (const k of ["burst", "ping", "horn"]) if (s[k] && !Object.hasOwn(s, k)) s[k] = own(s[k]);
    if (s.loop && !Object.hasOwn(s, "loop")) { const f = s.loop; s.loop = function (t, hz, g) { return f.call(this, t, hz, g * 0.4); }; } // sea and wind stay behind the action
    if (len) {
      const o = new OfflineAudioContext(2, Math.ceil(len * 48000), 48000), t0 = T, now = () => (T - t0) / 1000; Object.defineProperty(o, "currentTime", { get: now }); o.resume = async () => {}; window.AudioContext = function () { return o; };
      const v = Object.getOwnPropertyDescriptor(AudioParam.prototype, "value"); Object.defineProperty(AudioParam.prototype, "value", { ...v, set(x) { this.setValueAtTime(x, now()); } });
      for (const C of [AudioScheduledSourceNode, AudioBufferSourceNode]) { const f = C.prototype.start; C.prototype.start = function (at = now(), ...a) { return f.call(this, at, ...a); }; }
      track = o;
    } else if (live && !s.c) window.AudioContext = function () { return live; }; // made by the click in the panel, which browsers ask for
    own(s.start).call(s); return true;
  }
  async function soundtrack() { if (!track) return null; const b = await track.startRendering(), n = Math.min(b.length, 14400); track = null; for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; } return b; } // fades out at the end
  const navy = () => !!window.FRX && !!document.querySelector("#fleet");
  const V = (window.__v = {
    sound, soundtrack, hush(gone) { const s = window.fr?.snd; if (!s?.c) return; if (gone && !track) try { s.on = false; s.m.disconnect(); } catch {} else s.stop(); }, show, press, rulers, keyOf, paint, backdrop, slug, tidy, tick: (s, draw) => tick(s * 1000, draw), get errors() { return err; }, get canvas() { return gl?.domElement; }, get navy() { return navy(); }, set onAct(f) { onAct = f; }, set follow(v) { follow = v; }, get pageCam() { return pageCam(); },
    set cam(v) { want = v; }, set menus(v) { menus = v; document.documentElement.classList.toggle("vmenu", v); if (cam) { cam.clearViewOffset(); dispatchEvent(new Event("resize")); } },
    view() { if (!cam) return null; const p = cam.position; let t = target; if (!t) { const d = cam.getWorldDirection(p.clone()), k = d.y < -0.02 ? -p.y / d.y : 100; t = { x: p.x + d.x * k, y: p.y + d.y * k, z: p.z + d.z * k }; } return { p: [p.x, p.y, p.z], t: [t.x, t.y, t.z], fov: cam.fov }; },
    setView(v) { if (!cam || !v) return; own = v; place(); own = null; },
    ship() { const s = window.fr?.by?.[fr.st.id], d = window.fr?.data?.[fr.st.id]; return s && d ? { L: d.L, sub: d.g === "sub" } : null; },
    sea: () => !!document.querySelector("#seas") || navy(),
    async load() {
      const isNavy = () => /-navy\/(index\.html)?$/.test(location.pathname), ok = () => document.readyState === "complete" && (isNavy() ? !!(navy() && window.fr?.ready && fr.st.view !== "fleet" && window.FRW?.panel && (!window.FRO || FRW.X) && cam) : !!(cam && q.size > 0));
      const r = await settle(ok); if (navy() && FRX.parts) { FRX.parts.push({ order: -99, cam: () => !!own }); } return r;
    },
    async flow() { for (let j = 0; j < 3; j++) { for (let i = 0; i < 8; i++) tick(100); await settle(() => true, 45000, 300); } }, // a change of ship or view has a fade and loads in between
    begin(warm = 20) { phase = "shot"; T = 1e6; TT = Math.max(TT, 1e6); seed = 7; if (window.fr?.goTo && !want) fr.goTo(fr.goal(), true); for (let i = 0; i < warm; i++) tick(100, i >= warm - 2); },
    idle(ms) { phase = "shot"; tick(ms); },
    scenes() { if (!navy()) return []; const no = /aim-the-gun|^stop$|steer|walk|open-the|fly-the|raise|dive|surface|camera|follow|slow-motion|sound/; const A = [...document.querySelectorAll("#body .acts:not(.tg) button")].filter((b) => !b.closest(".shr,.fx") && !b.classList.contains("go") && (b.closest(".fw") || /^(launch|land|refuel) /i.test(b.textContent))).map((b) => ({ k: keyOf(b), n: b.textContent.trim() })); return A.filter((a) => a.k && a.k[0] !== "#" && !no.test(a.k)); },
  });
  Object.freeze(real);
})();
