/* Video mode for the 3D interactives: open any of them with ?video=1. @VLO225
   This file is the control panel, the camera moves and the recorder. agent.js runs inside the page.
   &easy=1 (the "Make a video" button) shows a short panel for visitors. The mark stays on unless the link says mark=0.
   Script control: await video.whenReady; await video.seek(seconds); await video.fire(); video.duration */
(() => {
  "use strict";
  const HERE = document.currentScript.src.replace(/[^/]*$/, "");
  const start = () => {
    document.querySelectorAll("plaintext").forEach((e) => e.remove()); document.title = (/[?&]easy=1/.test(location.search) ? "Make a video · " : "Video mode · ") + document.title;
    const P = new URLSearchParams(location.search), H = new URLSearchParams(location.hash.slice(1)), FOLDER = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop() || "page", NAVY = /-navy$/.test(FOLDER), SHIPS = NAVY || /^(after-nfr90|frigates|spruance-family|unbuilt-carriers)$/.test(FOLDER);
    const num = (k, d, a, b) => { const v = parseFloat(P.get(k)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }, vec = (t) => { const a = (t || "").split(",").map(Number); return a.length >= 7 && a.every(Number.isFinite) ? { p: a.slice(0, 3), t: a.slice(3, 6), fov: a[6] } : null; };
    const MOVES = { orbit: "Slow orbit", flyby: "Low flyby", push: "Push in", rise: "Sea level to top-down", hold: "Hold still", page: "The page's own camera" };
    const EASY = P.get("easy") === "1", PH = innerWidth <= 820, OWNER = P.get("mark") === "0";
    const S = { move: MOVES[P.get("move")] ? P.get("move") : EASY && !SHIPS ? "page" : "orbit", len: num("len", EASY && P.get("fire") ? 15 : 10, 1, 180), turn: num("turn", EASY ? 70 : 90, 10, 720), dir: P.get("dir") === "left" ? -1 : 1, ease: P.get("ease") !== "0", size: [360, 720, 1080, 2160].includes(+P.get("size")) ? +P.get("size") : EASY && PH ? 720 : 1080, fps: Math.round(num("fps", 30, 5, 60)), labels: P.get("labels") === "1" || (EASY && !SHIPS && P.get("labels") !== "0"), cap: P.get("captions") === "1", snd: P.get("sound") !== "0", mark: !OWNER, follow: P.get("follow") !== "0", fire: P.get("fire") || "", at: num("at", EASY ? 1 : 2, 0, 170), view: vec(P.get("view")), steps: (P.get("do") || "").split(";").filter(Boolean).map((s) => { const i = s.indexOf(":"); return { t: Math.max(0, +s.slice(0, i) || 0), k: s.slice(i + 1) }; }) };
    const UI = P.get("ui") !== "0"; if (NAVY && !H.get("ship")) H.set("ship", FOLDER[0] === "i" ? "ddx" : "cdg"); let hash = H.toString().replace(/%2C/g, ",").replace(/^([\w-]+)=$/, "$1");
    const extra = [...P].filter(([k]) => !"video easy move len turn dir ease size fps labels captions mark follow fire at view do ui".split(" ").includes(k));
    const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const n in o) n in e ? (e[n] = o[n]) : e.setAttribute(n, o[n]); e.append(...k.filter((x) => x != null)); return e; };
    document.documentElement.className = !UI ? "clean" : EASY ? "easy" : "";
    document.head.append(el("style", { textContent: `html,body{margin:0;height:100%;background:#050a12;color:#eef4fb;font:15px/1.4 Inter,system-ui,sans-serif;overflow:hidden}#vs{position:fixed;inset:0 330px 0 0;overflow:hidden}.clean #vs,.hid #vs{right:0}#vs iframe{position:absolute;border:0;transform-origin:0 0;background:#0c1829}#vs p{position:absolute;inset:0;margin:0;display:grid;place-items:center;background:rgba(5,10,18,.72);font-size:18px;z-index:2}#vs p[hidden]{display:none}
#vp{position:fixed;right:0;top:0;bottom:0;width:330px;box-sizing:border-box;overflow:auto;padding:16px 18px;background:#101f33;border-left:1px solid #2a3f5a}.clean #vp,.hid #vp{display:none}#vp h1{font-size:20px;margin:0 0 2px}#vp h2{font-size:15px;margin:20px 0 8px;color:#8fd0ff}#vp label{display:flex;align-items:center;gap:10px;margin:7px 0;min-height:32px}#vp label>span{flex:0 0 92px;color:#b9c9da}#vp select,#vp input[type=number]{flex:1;min-width:0;min-height:34px;background:#0a1524;color:inherit;border:1px solid #38506d;border-radius:6px;padding:4px 8px;font:inherit}#vp input[type=checkbox]{width:18px;height:18px;accent-color:#ffd27a}#vp button,#sh{min-height:38px;padding:6px 14px;border:1px solid #ffd27a;border-radius:7px;background:none;color:#ffd27a;font:inherit;font-weight:600;cursor:pointer}#vp button.go{background:#ffd27a;color:#152236}#vp button:disabled{opacity:.45;cursor:default}#vp button[aria-pressed=true]{background:#ffd27a;color:#152236}:focus-visible{outline:2px solid #8fd0ff;outline-offset:2px}#vp .r{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}#vp small{display:block;color:#a9bdd2;font-size:13.5px;margin:4px 0}#vp ul{margin:6px 0;padding:0;list-style:none;font-size:14px}#vp li{display:flex;gap:8px;justify-content:space-between;align-items:center;border-top:1px solid #2a3f5a;padding:3px 0}#vp li button{border:0;min-height:30px;padding:2px 6px}#vp progress{width:100%;height:8px;accent-color:#ffd27a}#go{position:sticky;bottom:-17px;margin:14px -18px 8px;padding:4px 18px 10px;background:#101f33;border-top:1px solid #2a3f5a}#msg{margin:4px 0;font-size:14px;color:#ffd27a}
@media(max-width:820px){#vs{inset:0 0 46vh 0}#vp{left:0;top:auto;width:auto;height:46vh;border-left:0;border-top:1px solid #2a3f5a}.clean #vs,.hid #vs{bottom:0}.easy:not(.hid) #vs{bottom:auto;height:56.25vw}.easy #vp{top:56.25vw;height:auto}}
.easy #vp .ch{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0}.easy #vp .ch.n{grid-template-columns:repeat(4,1fr)}.easy #vp .ch button{border-color:#38506d;color:#eef4fb;font-weight:500;padding:8px 6px;min-height:42px}.easy #vp .ch button[aria-pressed=true]{background:#ffd27a;border-color:#ffd27a;color:#152236;font-weight:600}.easy #vp h1{font-size:23px;line-height:1.2;margin-bottom:6px}.easy #vp h2{margin:18px 0 8px}.easy #vp label{display:block;margin:0}.easy #vp label.c{display:flex;margin-top:12px}.easy #vp select{width:100%;min-height:42px}.easy #go .r{display:flex}.easy #go .go{flex:1;min-height:46px;font-size:16px}.easy #vp a{color:#8fd0ff}#res{width:100%;height:100%;position:absolute;inset:0;background:#000;z-index:3;object-fit:contain}` }));
    const wait = el("p", { textContent: "Loading the shot" }), stage = el("div", { id: "vs" }, wait); document.body.append(stage);
    const PQ = () => (S.size === 360 ? 0.5 : 1.5); // sharpness of the preview
    /* one shot = one fresh copy of the page, so that the same link always starts from the same moment */
    let A = null, frame = null, cur = 0, base = S.view, done = new Set(), busy = 0, mode = "idle", tok = 0, ready = false, lastErr = "";
    const W = 1280, HT = 720, fit = () => { if (!frame) return; const w = stage.clientWidth, h = stage.clientHeight; if (!UI) { frame.style.cssText = busy === 2 ? `left:0;top:0;width:${W}px;height:${HT}px` : "left:0;top:0;width:100%;height:100%"; return; } const k = Math.min(w / W, h / HT); frame.style.cssText = `width:${W}px;height:${HT}px;transform:scale(${k});left:${(w - W * k) / 2}px;top:${(h - HT * k) / 2}px`; }; addEventListener("resize", fit);
    const show = () => { if (!A) return; A.show.labels = S.labels; A.show.cap = S.cap; A.show.mark = S.mark; A.follow = S.follow; A.tidy(); A.rulers(); };
    async function load(dpr) {
      const my = ++tok; wait.hidden = false; wait.textContent = "Loading the shot"; A?.hush(1); frame?.remove(); A = null; frame = el("iframe", { title: "3D view", allow: "fullscreen; autoplay" }); stage.prepend(frame); fit();
      const q = new URLSearchParams([["video", "1"], ["vframe", "1"], ["vdpr", dpr], ...(NAVY ? [["test", "1"], ["dpr", dpr]] : []), ...extra]); frame.src = location.pathname + "?" + q + (hash ? "#" + hash : "");
      while (!frame?.contentWindow?.__v) { if (my !== tok) return false; await new Promise((r) => setTimeout(r, 30)); }
      const a = frame.contentWindow.__v; if (!await a.load()) throw new Error("The page did not finish loading"); if (my !== tok) return false; A = a; show();
      for (const s of S.steps) if (s.t === 0) await A.press(s.k); if (S.steps.some((s) => s.t === 0)) await A.flow();
      base = S.view; if (base) A.setView(base); A.cam = base; A.begin(UI ? 20 : 20); if (!base) base = A.view(); cur = 0; done = new Set(S.steps.filter((s) => s.t === 0)); if (my !== tok) return false; wait.hidden = true; live(); return true;
    }
    /* camera moves, all measured from the view you framed */
    const mix = (a, b, k) => a + (b - a) * k;
    function camAt(s) {
      if (S.move === "page" || !base) return null; let u = Math.min(1, Math.max(0, s / S.len)); if (S.ease) u = u * u * u * (u * (u * 6 - 15) + 10);
      const { p, t, fov } = base, x = p[0] - t[0], y = p[1] - t[1], z = p[2] - t[2], d = Math.hypot(x, y, z) || 1, az = Math.atan2(x, z), e0 = Math.asin(Math.max(-1, Math.min(1, y / d))), sea = A.sea();
      const at = (a, e, r) => [t[0] + Math.sin(a) * Math.cos(e) * r, t[1] + Math.sin(e) * r, t[2] + Math.cos(a) * Math.cos(e) * r], top = 88.5 * Math.PI / 180;
      if (S.move === "orbit") return { p: at(az + S.dir * u * S.turn * Math.PI / 180, e0, d), t, fov };
      if (S.move === "push") return { p: at(az, e0, d * mix(1, 0.42, u)), t, fov };
      if (S.move === "rise") { const low = sea ? Math.asin(Math.min(0.9, Math.max(-0.9, (Math.max(3, d * 0.012) - t[1]) / d))) : 0.07; return { p: at(az, mix(low, top, u), d), t, fov }; }
      if (S.move === "flyby") { const k = S.dir * mix(-0.95, 0.95, u) * d, b = 0.5 * d, h = sea ? Math.max(4, 0.04 * d) : t[1] + 0.12 * d; return { p: [t[0] + Math.sin(az) * b + Math.cos(az) * k, h, t[2] + Math.cos(az) * b - Math.sin(az) * k], t, fov }; }
      return { p, t, fov };
    }
    const events = () => [...S.steps.filter((s) => s.t > 0), ...(S.fire ? [{ t: S.at, k: S.fire, fire: 1 }] : [])].sort((a, b) => a.t - b.t);
    async function step(draw = true) { /* one picture further */
      const t = cur / S.fps; for (const e of events()) { const id = e.t + e.k; if (e.t <= t + 1e-6 && !done.has(id)) { done.add(id); await A.press(e.k); show(); } }
      cur++; A.cam = camAt(cur / S.fps); A.tick(1 / S.fps, draw);
    }
    let chain = Promise.resolve(); const lock = (f) => (chain = chain.then(f, f));
    const seek = (sec) => lock(async () => { const n = Math.max(0, Math.round((+sec || 0) * S.fps)); if (mode === "idle" || n < cur || !A) { mode = "shot"; await load(UI ? PQ() : devicePixelRatio || 1); A.cam = camAt(0); A.tick(0.0001); } while (cur < n) await step(n - cur <= 6); return cur / S.fps; });
    window.video = { get ready() { return ready; }, whenReady: null, get duration() { return S.len; }, get fps() { return S.fps; }, get time() { return cur / S.fps; }, get error() { return lastErr; }, seek, scenes: () => A?.scenes() || [],
      fire: (key) => lock(async () => { const k = key || S.fire || A?.scenes()[0]?.k; if (!k) throw new Error("This page has no weapon scenes"); mode = "shot"; const e = { t: cur / S.fps, k }; if (e.t === 0) { S.fire = k; S.at = 0; } else S.steps.push(e); return k; }), record: (o) => record(o) };
    /* free look between shots */
    let last = 0, rest = 0; const loop = (n) => { requestAnimationFrame(loop); if (performance.now() < rest) return; const dt = Math.min(100, n - last); last = n; if (mode === "idle" && A && !busy && UI) { A.cam = null; const a0 = performance.now(); A.idle(dt); const c = performance.now() - a0; if (c > 60) rest = a0 + c * 2.5; } }; // a slow computer gets time for clicks between pictures
     if (UI) requestAnimationFrame(loop);
    const keepView = () => { if (mode === "idle" && A) { const v = A.view(); if (v) { S.view = { p: v.p.map((q) => +q.toFixed(2)), t: v.t.map((q) => +q.toFixed(2)), fov: +v.fov.toFixed(2) }; } link(); } };
    const back = () => { mode = "idle"; if (A && base) { A.cam = null; A.setView(base); } };
    function link() {
      const q = new URLSearchParams([["video", "1"], ...(EASY ? [["easy", "1"]] : []), ["move", S.move], ["len", S.len]]); if (S.move === "orbit") q.set("turn", S.turn); if (S.dir < 0) q.set("dir", "left"); if (!S.ease) q.set("ease", "0"); q.set("size", S.size); q.set("fps", S.fps);
      if (S.labels) q.set("labels", "1"); else if (EASY && !SHIPS) q.set("labels", "0"); if (S.cap) q.set("captions", "1"); if (NAVY && !S.snd) q.set("sound", "0"); if (OWNER) q.set("mark", "0"); if (S.fire) { q.set("fire", S.fire); q.set("at", S.at); if (!S.follow) q.set("follow", "0"); } if (S.steps.length) q.set("do", S.steps.map((s) => +s.t.toFixed(2) + ":" + s.k).join(";")); if (S.view) q.set("view", [...S.view.p, ...S.view.t, S.view.fov].join(","));
      for (const [k, v] of extra) q.set(k, v); const u = location.pathname + "?" + q.toString().replace(/%2C/g, ",").replace(/%3A/g, ":").replace(/%3B/g, ";") + (hash ? "#" + hash : ""); if (UI) history.replaceState(null, "", u); return location.origin + u;
    }
    const secs = (n) => (n < 90 ? Math.round(n) + " s" : Math.round(n / 60) + " min");
    let stop = false;
    /* live sound: on from the first click in the panel, and the Sound switch acts at once. The clip gets its own track */
    let AC = null; function hear() { if (S.snd) try { AC ??= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== "running") AC.resume(); } catch { return; } live(); }
    const live = () => { if (!AC || !A) return; if (S.snd && busy !== 2) A.sound(0, AC); else A.hush(); };
    if (NAVY && UI) for (const e of ["click", "keydown", "touchend"]) addEventListener(e, () => hear(), true);
    const soundNote = () => (!NAVY || !S.snd || S.aud === "aac" ? "" : S.aud ? ". The sound is in Opus format, which some apps cannot play; Chrome on a Mac, Windows or Android saves the usual format" : ". This browser cannot save sound, so the clip is silent");
    async function preview() { if (busy) { stop = true; return; } keepView(); busy = 1; stop = false; mode = "shot"; paintUI(); try { await lock(async () => { await load(PQ()); let t0 = performance.now(); while (cur < S.len * S.fps && !stop) { await step(); say(`${(cur / S.fps).toFixed(1)} of ${S.len} s`); const due = t0 + (cur * 1000) / S.fps, n = performance.now(); if (n > due + 250) t0 = n - (cur * 1000) / S.fps; await new Promise((r) => setTimeout(r, Math.max(0, due - n))); } if (!stop) await new Promise((r) => setTimeout(r, 600)); }); say(""); } catch (e) { fail(e); } busy = 0; back(); paintUI(); }
    /* the recorder draws every picture first and only then stores it: a slow computer takes longer but never drops one */
    async function codec(w, h, fps) {
      if (!window.VideoEncoder) throw new Error("This browser cannot save video. Use a current Chrome, Edge or Safari."); const px = w * h * fps, rate = Math.round(px * (h > 1100 ? 0.13 : 0.2));
      const L = h > 1100 ? ["640034", "640033"] : ["64002a", "640033", "42e01f"], C = [...L.map((l) => ["avc", "avc1." + l]), ["hevc", h > 1100 ? "hvc1.1.6.L153.B0" : "hvc1.1.6.L123.B0"], ["vp9", h > 1100 ? "vp09.00.52.08" : "vp09.00.41.08"], ["av1", h > 1100 ? "av01.0.13M.08" : "av01.0.09M.08"]];
      for (const [m, c] of C) { const cfg = { codec: c, width: w, height: h, bitrate: rate, framerate: fps, latencyMode: "quality", ...(m === "avc" ? { avc: { format: "avc" } } : {}) }; try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return [m, cfg]; } catch {} } throw new Error("This browser cannot save " + (h > 1100 ? "4K" : "1080p") + " video.");
    }
    async function acodec() { if (!window.AudioEncoder) return null; for (const [m, c] of [["aac", "mp4a.40.2"], ["opus", "opus"]]) { const cfg = { codec: c, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 }; try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return [m, cfg]; } catch {} } return null; }
    async function encodeSound(b, cfg) {
      const list = []; let bad = null; const enc = new AudioEncoder({ output: (c, m) => list.push([c, m]), error: (e) => (bad = e) }); enc.configure(cfg);
      for (let i = 0; i < b.length; i += 4800) { const n = Math.min(4800, b.length - i), d = new Float32Array(n * 2); for (let c = 0; c < 2; c++) d.set(b.getChannelData(Math.min(c, b.numberOfChannels - 1)).subarray(i, i + n), c * n); const a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / 48000) * 1e6), data: d }); enc.encode(a); a.close(); }
      await enc.flush(); enc.close(); if (bad) throw bad; return list;
    }
    async function record(o = {}) {
      if (busy) { stop = true; return null; } keepView(); busy = 2; stop = false; mode = "shot"; paintUI(); let out = null, awake = null; try { awake = await navigator.wakeLock?.request("screen"); } catch {}
      try { await lock(async () => {
        const h = S.size, w = h * 16 / 9, N = Math.round(S.len * S.fps); if (!window.Mp4Muxer) await new Promise((r, j) => document.head.append(el("script", { src: HERE + "mp4-muxer.js", onload: r, onerror: () => j(new Error("The recorder did not load")) })));
        const [mc, cfg] = await codec(w, h, S.fps), ac = NAVY && S.snd ? await acodec() : null, V = [], target = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({ target, video: { codec: mc, width: w, height: h, frameRate: S.fps }, ...(ac ? { audio: { codec: ac[0], numberOfChannels: 2, sampleRate: 48000 } } : {}), fastStart: "in-memory" }); let bad = null;
        const enc = new VideoEncoder({ output: (c, m) => V.push([c, m]), error: (e) => (bad = e) }); enc.configure(cfg);
        await load(h / HT); A.cam = camAt(0); A.tick(0.0001); if (ac) A.sound(S.len);
        const c = Object.assign(frame.contentDocument.createElement("canvas"), { width: w, height: h }), back0 = await A.backdrop(w, h), g = c.getContext("2d", { alpha: false }), t0 = performance.now(); g.imageSmoothingQuality = "high";
        for (let i = 0; i < N; i++) {
          if (stop) break; if (bad) throw bad; g.globalAlpha = 1; back0 ? g.drawImage(back0, 0, 0, w, h) : g.fillRect(0, 0, w, h); g.drawImage(A.canvas, 0, 0, w, h); A.paint(g, h / HT);
          const f = new VideoFrame(c, { timestamp: Math.round((i * 1e6) / S.fps), duration: Math.round(1e6 / S.fps) }); enc.encode(f, { keyFrame: i % (S.fps * 2) === 0 }); f.close();
          while (enc.encodeQueueSize > 3) await new Promise((r) => setTimeout(r, 4)); if (i < N - 1) await step(); if (i % 5 === 4) { say(`Recording ${Math.round(((i + 1) / N) * 100)}%, about ${secs(((performance.now() - t0) / 1000 / (i + 1)) * (N - i - 1))} left`, (i + 1) / N); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); }
        }
        if (stop) { enc.close(); say("Recording stopped"); return; } await enc.flush(); if (bad) throw bad; enc.close(); const B = ac && (await A.soundtrack()), U = B ? await encodeSound(B, ac[1]) : []; S.aud = U.length ? ac[0] : "";
        for (let i = 0, j = 0; i < V.length || j < U.length; ) if (j >= U.length || (i < V.length && V[i][0].timestamp <= U[j][0].timestamp)) mux.addVideoChunk(...V[i++]); else mux.addAudioChunk(...U[j++]); mux.finalize(); out = new Blob([target.buffer], { type: "video/mp4" });
        const n = [FOLDER, H.get("ship"), S.fire.replace(/[^a-z0-9-]/g, "") || S.move, h === 2160 ? "4k" + S.fps : h + "p" + S.fps].filter(Boolean).join("-") + ".mp4"; S.name = n; if (!o.quiet && !EASY) { const a = el("a", { href: URL.createObjectURL(out), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); } say(`Saved ${n} (${(out.size / 1e6).toFixed(1)} MB${mc === "avc" ? "" : ", " + mc.toUpperCase()})${soundNote()}`);
      }); } catch (e) { fail(e); }
      awake?.release?.().catch(() => {}); if (EASY && out && !o.quiet) { busy = 0; result(out); return out; }
      busy = 0; fit(); if (UI && A) try { await lock(() => load(PQ())); } catch (e) { fail(e); } back(); paintUI(); return out;
    }
    /* panel */
    let say = () => {}, paintUI = () => {}, result = () => {}; const fail = (e) => { lastErr = String(e?.message || e); console.error(e); wait.hidden = true; say(lastErr); };
    const reload = () => lock(async () => { mode = "shot"; busy = 1; paintUI(); try { await load(PQ()); } catch (e) { fail(e); } busy = 0; back(); link(); paintUI(); });
    if (UI) {
      const pan = el("aside", { id: "vp", "aria-label": "Video controls" }), msg = el("p", { id: "msg", role: "status" }), bar = el("progress", { max: 1, value: 0, hidden: true }); document.body.append(pan);
      say = (t, k) => { msg.textContent = t; bar.hidden = k == null; if (k != null) bar.value = k; };
      const row = (n, c) => el("label", {}, el("span", { textContent: n }), c), sel = (o, v, f) => { const e = el("select", { onchange: () => f(e.value) }, ...Object.entries(o).map(([k, n]) => el("option", { value: k, textContent: n }))); e.value = v; return e; }, set = (f) => (v) => { f(v); link(); show(); paintUI(); };
      const chk = (n, v, f) => el("label", {}, el("input", { type: "checkbox", checked: v, onchange: (e) => set(f)(e.target.checked) }), n), nr = (v, a, b, st, f) => el("input", { type: "number", value: v, min: a, max: b, step: st, onchange: (e) => { const x = Math.min(b, Math.max(a, +e.target.value || a)); e.target.value = x; set(f)(x); } });
      const ships = () => { const f = frame?.contentWindow?.fr, D = f?.data; if (!D) return null; const o = {}; for (const d of Object.values(D)) { if (!d.n || /^(ags|vespucci_sails)$/.test(d.id)) continue; const L = frame.contentWindow.FRN?.has?.(d.id) ? Object.values(f.HK).filter((h) => h.id === d.id && h.no) : []; if (L.length > 1) for (const h of L) o[d.id + "|" + h.no] = h.n + " " + h.no; else o[d.id] = d.n + (d.no ? " " + d.no : ""); } return o; }, shipNow = (o) => { const k = H.get("ship"), h = H.get("hull"), no = frame?.contentWindow?.fr?.data?.[k]?.no; return [k + "|" + h, k + "|" + no, k].find((x) => o[x]) || Object.keys(o).find((x) => x.startsWith(k + "|")) || k; };
      const page = (k, v) => { H.set(k, v); hash = H.toString().replace(/%2C/g, ","); if (k === "ship") { H.delete("hull"); const [a, b] = v.split("|"); H.set("ship", a); if (b) H.set("hull", b); hash = H.toString().replace(/%2C/g, ","); S.view = null; S.fire = ""; S.steps = []; } else keepView(); reload(); };
      let menus = false; const setMenus = (v) => { menus = v; if (A) { A.menus = v; A.onAct = v ? (k, n) => { S.steps.push({ t: 0, k, n }); link(); paintUI(); } : null; } };
      /* the short panel for visitors */
      const sc0 = () => { const a = A?.scenes() || []; if (S.fire && !a.some((x) => x.k === S.fire)) a.unshift({ k: S.fire, n: (S.fire[0].toUpperCase() + S.fire.slice(1)).replace(/-/g, " ") }); return a; };
      const ch = (o, v, f, c = "") => el("div", { className: "ch " + c }, ...Object.entries(o).map(([k, n]) => el("button", { type: "button", textContent: n, disabled: !!busy, "aria-pressed": String(String(v) === k), onclick: () => set(f)(k) })));
      const EM = { ...(SHIPS ? {} : { page: "As it plays" }), orbit: "Circle around", push: "Move closer", ...(SHIPS ? { flyby: "Low pass" } : {}), rise: "Rise to the top" };
      const easy = () => {
        const y = pan.scrollTop, D = NAVY && ships(), sc = NAVY ? sc0() : [], can = !!window.VideoEncoder, dis = (e) => { e.disabled = !!busy; return e; };
        pan.replaceChildren(...[el("h1", { textContent: "Make a video" }), el("small", { textContent: "Drag and zoom in the picture to choose where the clip starts." }),
          D ? el("h2", { textContent: "Ship" }) : null, D ? dis(sel(D, shipNow(D), (v) => page("ship", v))) : null,
          sc.length ? el("h2", { textContent: "Action" }) : null, sc.length ? dis(sel({ "": "Just the ship", ...Object.fromEntries(sc.map((x) => [x.k, x.n])) }, S.fire, set((v) => { S.fire = v; S.at = 1; S.len = v ? Math.max(15, S.len) : Math.min(10, S.len); }))) : null,
          el("h2", { textContent: "Camera" }), ch(EM, S.move, (v) => (S.move = v)), S.fire ? el("small", { textContent: "During the action the camera follows it." }) : null,
          el("h2", { textContent: "Length" }), ch({ 5: "5 s", 10: "10 s", 15: "15 s", 25: "25 s" }, S.len, (v) => (S.len = +v), "n"),
          SHIPS ? el("h2", { textContent: "Light" }) : null, SHIPS ? dis(sel({ day: "Day", ...(NAVY ? { gold: "Golden hour" } : {}), storm: "Overcast", night: "Night" }, H.get("time") || "day", (v) => page("time", v))) : null,
          Object.assign(chk("Show labels", S.labels, (v) => (S.labels = v)), { className: "c" }), NAVY ? Object.assign(chk("Sound", S.snd, (v) => { S.snd = v; hear(); }), { className: "c" }) : null,
          el("div", { id: "go" }, el("div", { className: "r" }, el("button", { type: "button", className: "go", textContent: busy === 2 ? "Stop" : "Make video", disabled: busy === 1 || !can, onclick: () => record() }), el("button", { type: "button", textContent: busy === 1 && mode === "shot" && A ? "Stop" : "Preview", disabled: busy === 2, onclick: () => preview() })), bar, msg),
          el("small", { textContent: can ? "Made on your device; nothing is uploaded. It can take a few minutes, so keep this page open. " + (NAVY ? "Clips" : "Clips have no sound and") + " carry the @VLO225 mark." : "This browser cannot save video. Use a current Chrome, Edge or Safari." }),
          el("div", { className: "r" }, el("button", { type: "button", textContent: "Back to the 3D page", onclick: () => { location.href = location.pathname + (hash ? "#" + hash : ""); } })), el("small", {}, el("a", { href: link().replace("&easy=1", ""), textContent: "More options" }))].filter(Boolean)); pan.scrollTop = y;
      };
      result = (blob) => { /* look at the clip, then save or share it */
        const url = URL.createObjectURL(blob), v = el("video", { id: "res", src: url, controls: true, loop: !S.aud, muted: !S.aud, autoplay: true, playsInline: true }), F0 = new File([blob], S.name, { type: "video/mp4" }); stage.append(v); v.play?.().catch(() => { v.muted = true; v.play().catch(() => {}); });
        const share = (() => { try { return navigator.canShare?.({ files: [F0] }); } catch { return false; } })();
        pan.replaceChildren(el("h1", { textContent: "Your video is ready" }), el("small", { textContent: `${S.len} seconds, ${(blob.size / 1e6).toFixed(1)} MB${soundNote()}` }),
          el("div", { className: "r" }, el("button", { type: "button", className: "go", textContent: "Save video", onclick: () => { const a = el("a", { href: url, download: S.name }); document.body.append(a); a.click(); a.remove(); } }), share ? el("button", { type: "button", textContent: "Share", onclick: () => navigator.share({ files: [F0], title: "Made on vlo225.github.io" }).catch(() => {}) }) : null),
          el("small", { textContent: "You are free to post it. If you do, tag @VLO225 on X." }),
          el("div", { className: "r" }, el("button", { type: "button", textContent: "Make another", onclick: () => { v.remove(); URL.revokeObjectURL(url); say(""); reload(); } }))); pan.scrollTop = 0; pan.querySelector(".go").focus();
      };
      const full = () => {
        const y = pan.scrollTop, off = !!busy, D = frame?.contentWindow?.fr?.data, sc = A?.scenes() || []; if (S.fire && A && !sc.some((x) => x.k === S.fire)) sc.unshift({ k: S.fire, n: S.fire.replace(/-/g, " ") });
        if (!off && A && menus) A.menus = true;
        pan.replaceChildren(...[el("h1", { textContent: "Video mode" }), el("small", { textContent: menus ? "Click the page's own buttons to set up the scene. Every click is kept for the shot." : "Drag in the picture to frame the start of the shot." }),
          SHIPS ? el("h2", { textContent: "Scene" }) : null, NAVY && D ? row("Ship", sel(ships(), shipNow(ships()), (v) => page("ship", v))) : null,
          SHIPS ? row("Light", sel({ day: "Day", ...(NAVY ? { gold: "Golden hour" } : {}), storm: "Overcast", night: "Night" }, H.get("time") || "day", (v) => page("time", v))) : null, SHIPS ? row("Sea", sel({ calm: "Calm", moderate: "Moderate", rough: "Rough" }, H.get("sea") || "moderate", (v) => page("sea", v))) : null,
          el("h2", { textContent: "Page menus" }), el("div", { className: "r" }, el("button", { type: "button", textContent: menus ? "Hide menus" : "Show menus", "aria-pressed": String(menus), disabled: off, onclick: () => { setMenus(!menus); paintUI(); } })),
          S.steps.length ? el("ul", {}, ...S.steps.map((s) => el("li", {}, el("span", { textContent: (s.t ? s.t.toFixed(1) + " s: " : "Before the shot: ") + (s.n || s.k.replace(/^#/, "").replace(/-/g, " ")) }), el("button", { type: "button", textContent: "Remove", disabled: off, onclick: () => { keepView(); S.steps.splice(S.steps.indexOf(s), 1); reload(); } })))) : null,
          el("h2", { textContent: "Camera" }), row("Move", sel(MOVES, S.move, set((v) => (S.move = v)))), row("Length (s)", nr(S.len, 1, 180, 1, (v) => (S.len = v))), S.move === "orbit" ? row("Turn (°)", nr(S.turn, 10, 720, 10, (v) => (S.turn = v))) : null, /orbit|flyby/.test(S.move) ? row("Direction", sel({ 1: "To the right", "-1": "To the left" }, S.dir, set((v) => (S.dir = +v)))) : null, S.move !== "page" && S.move !== "hold" ? chk("Smooth start and stop", S.ease, (v) => (S.ease = v)) : null,
          NAVY ? el("h2", { textContent: "Fire" }) : null, NAVY ? row("Weapon", sel({ "": "None", ...Object.fromEntries(sc.map((x) => [x.k, x.n])) }, S.fire, set((v) => (S.fire = v)))) : null, NAVY && S.fire ? row("Starts at (s)", nr(S.at, 0, 170, 0.5, (v) => (S.at = v))) : null, NAVY && S.fire ? chk("Camera follows the missile", S.follow, (v) => (S.follow = v)) : null,
          el("h2", { textContent: "Show" }), chk("Labels", S.labels, (v) => (S.labels = v)), chk("Captions", S.cap, (v) => (S.cap = v)), NAVY ? chk("Sound", S.snd, (v) => { S.snd = v; hear(); }) : null, OWNER ? chk("@VLO225 mark", S.mark, (v) => (S.mark = v)) : null,
          el("h2", { textContent: "Clip" }), row("Size", sel({ 720: "720p", 1080: "1080p", 2160: "4K", 360: "Draft, small and quick" }, S.size, set((v) => (S.size = +v)))), row("Frame rate", sel({ [S.fps]: S.fps + " fps", 30: "30 fps", 60: "60 fps" }, S.fps, set((v) => (S.fps = +v)))) /* others through the link */,
          el("div", { id: "go" }, el("div", { className: "r" }, el("button", { type: "button", className: "go", textContent: busy === 2 ? "Stop" : "Record", disabled: busy === 1, onclick: () => { setMenus(false); record(); } }), el("button", { type: "button", textContent: busy === 1 ? "Stop" : "Preview", disabled: busy === 2, onclick: () => { setMenus(false); preview(); } }), el("button", { type: "button", textContent: "Copy link", disabled: off, onclick: async () => { keepView(); const u = link(); try { await navigator.clipboard.writeText(u); say("Link to this shot copied"); } catch { prompt("Copy this link", u); } } })),
          bar, msg), el("small", { textContent: "Clips have no sound. Press H to hide or show this panel." }), el("div", { className: "r" }, el("button", { type: "button", textContent: "Leave video mode", onclick: () => { location.href = location.pathname + (hash ? "#" + hash : ""); } }))].filter(Boolean));
        pan.scrollTop = y;
      };
      paintUI = EASY ? easy : full;
      const key = (e) => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return; if (e.key === "h" || e.key === "H") { e.preventDefault(); e.stopPropagation(); document.documentElement.classList.toggle("hid"); fit(); } }; addEventListener("keydown", key);
      setInterval(() => { const w = frame?.contentWindow; if (w && !w.__k) { w.__k = 1; w.addEventListener("keydown", key, true); } }, 500);
    }
    window.video.whenReady = lock(async () => { try { busy = UI ? 1 : 0; paintUI(); await load(UI ? PQ() : devicePixelRatio || 1); if (UI) { busy = 0; back(); paintUI(); } else { mode = "shot"; A.cam = camAt(0); A.tick(0.0001); } ready = true; } catch (e) { busy = 0; fail(e); paintUI(); } return ready; });
  };
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", start) : start();
})();
