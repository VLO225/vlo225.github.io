// ── Shared search helpers: typo tolerance, ranking and the Pagefind full-text index ──
const Search = (() => {
  const near = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 99;
    const d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const tmp = d[j];
        d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = tmp;
      }
    }
    return d[b.length];
  };
  // Words found in titles, tags and series, for "did you mean" style typo matching
  const vocabOf = (texts) => {
    const v = new Set();
    texts.forEach(t => t.toLowerCase().split(/[^a-z0-9-]+/).forEach(w => { if (w.length > 2) v.add(w); }));
    return v;
  };
  const variants = (vocab) => (w) => {
    const out = [w];
    if (w.length < 4) return out;
    const tol = w.length >= 7 ? 2 : 1, found = [];
    vocab.forEach(v => { if (v !== w) { const d = near(w, v); if (d <= tol) found.push([d, v]); } });
    found.sort((a, b) => a[0] - b[0]).forEach(f => out.push(f[1]));
    return out;
  };
  const score = (words, title, meta, url, rank) => {
    const t = title.toLowerCase(), g = meta.toLowerCase(); let n = 0;
    words.forEach(vs => { if (vs.some(w => t.includes(w))) n += 6; if (vs.some(w => g.includes(w))) n += 3; });
    const i = rank.indexOf(url);
    return i >= 0 ? n + 3 * (1 - i / Math.max(rank.length, 1)) : n;
  };
  // Pagefind index (built by the publish workflow). Falls back quietly if absent.
  let pf = null;
  const load = () => pf || (pf = import("/pagefind/pagefind.js").then(async (p) => { await p.options({ excerptLength: 22 }); return p; }).catch(() => null));
  const fullText = async (text, vocab) => {
    const p = await load(); if (!p) return null;
    // Swap obvious typos for the closest known word before asking the index
    const vs = variants(vocab), fixed = text.split(/\s+/).map(w => { const v = vs(w); return v.length > 1 && !vocab.has(w) ? v[1] : w; }).join(" ");
    const r = await p.search(fixed), hits = new Map();
    (await Promise.all(r.results.slice(0, 60).map(x => x.data()))).forEach(d => hits.set(d.url.replace(/[?#].*$/, ""), d.excerpt));
    return hits;
  };
  return { near, vocabOf, variants, score, load, fullText, onHome: null };
})();

(() => {
  // ── Archive index: search (full text via Pagefind + typo tolerance), type chips, tags, sort, paging ──
  const grid = document.getElementById("grid");
  if (grid) {
    const cards = [...grid.querySelectorAll(".card")];
    const q = document.getElementById("q");
    const sort = document.getElementById("sort");
    const status = document.getElementById("status");
    const nomatch = document.getElementById("nomatch");
    const moreBtn = document.getElementById("more");
    const extra = document.getElementById("home-extra");
    const PAGE = matchMedia("(max-width: 640px)").matches ? 6 : 12;
    let limit = PAGE;
    const params = new URLSearchParams(location.search);
    const st = { type: params.get("type") || "all", tag: params.get("tag") || "", q: params.get("q") || "", sort: params.get("sort") || "new" };
    q.value = st.q; sort.value = st.sort;

    const vocab = Search.vocabOf(cards.map(c => c.dataset.title + " " + c.dataset.tags.replace(/\|/g, " ") + " " + c.dataset.series));
    const near = Search.near, variants = Search.variants(vocab);
    let pfHits = null, pfFor = "";
    async function fullText(text) {
      const hits = await Search.fullText(text, vocab);
      if (!hits || text !== st.q.trim().toLowerCase()) return;
      pfHits = hits; pfFor = text; apply(true);
    }

    function syncUrl() {
      const p = new URLSearchParams();
      if (st.type !== "all") p.set("type", st.type);
      if (st.tag) p.set("tag", st.tag);
      if (st.q.trim()) p.set("q", st.q.trim());
      if (st.sort !== "new") p.set("sort", st.sort);
      const s = p.toString();
      history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
    }

    function apply(fromPf) {
      document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.type === st.type)));
      document.querySelectorAll(".tagline .tag[data-tag]").forEach(t => t.setAttribute("aria-pressed", String(t.dataset.tag === st.tag)));
      const hiddenActive = document.querySelector(".tagline .tag.more[aria-pressed='true']");
      if (hiddenActive) document.getElementById("tagline").classList.add("open");
      const text = st.q.trim().toLowerCase();
      const words = text.split(/\s+/).filter(Boolean).map(variants);
      if (text && !fromPf && pfFor !== text) { pfHits = null; fullText(text); }
      if (!text) pfHits = null;
      const matched = [];
      cards.forEach(c => {
        const href = c.getAttribute("href");
        const fromIndex = pfHits && pfHits.has(href);
        const ok = (st.type === "all" || c.dataset.type === st.type)
          && (!st.tag || c.dataset.tags.includes("|" + st.tag + "|"))
          && (!words.length || fromIndex || words.every(vs => vs.some(w => c.dataset.search.includes(w))));
        let hit = c.querySelector(".hit");
        if (ok && fromIndex && pfHits.get(href)) {
          if (!hit) { hit = document.createElement("p"); hit.className = "hit"; c.querySelector(".in h3").after(hit); }
          hit.innerHTML = "…" + pfHits.get(href) + "…";
        } else if (hit) hit.remove();
        c.classList.toggle("searching", !!(ok && text));
        if (ok) matched.push(c); else c.hidden = true;
      });
      const rank = [...(pfHits ? pfHits.keys() : [])];
      const score = (c) => words.length ? Search.score(words, c.dataset.title, c.dataset.tags + " " + c.dataset.series, c.getAttribute("href"), rank) : 0;
      const sc = new Map(cards.map(c => [c, score(c)]));
      const sorted = [...cards].sort((a, b) => {
        if (words.length && st.sort === "new") { const d = sc.get(b) - sc.get(a); if (d) return d; }
        if (st.sort === "title") return a.dataset.title.localeCompare(b.dataset.title);
        if (st.sort === "era") return (parseInt(a.dataset.year) || 1e9) - (parseInt(b.dataset.year) || 1e9);
        const d = a.dataset.date.localeCompare(b.dataset.date);
        return st.sort === "old" ? d : -d;
      });
      sorted.forEach(c => grid.appendChild(c));
      const filtered = !!(st.type !== "all" || st.tag || text);
      // Paging: only when browsing everything
      // Featured cards already show above; skip them in the list until a filter or search is on
      const feat = new Set([...document.querySelectorAll(".featgrid .card")].map(c => c.getAttribute("href")));
      let shown = 0, left = 0;
      sorted.forEach(c => {
        if (!matched.includes(c)) return;
        if (!filtered && feat.has(c.getAttribute("href"))) { c.hidden = true; return; }
        shown++; c.hidden = !filtered && shown > limit; if (c.hidden) left++;
      });
      const hAll = document.getElementById("h-all");
      if (hAll) hAll.textContent = filtered ? "Results" : (feat.size && st.sort === "new" ? "Latest" : "All entries");
      if (moreBtn) {
        moreBtn.hidden = left <= 0;
        moreBtn.textContent = `Show ${Math.min(left, PAGE)} more · ${left} left`;
      }
      if (extra) extra.hidden = filtered;
      nomatch.hidden = matched.length > 0;
      const stc = document.getElementById("st-clear"); if (stc) stc.hidden = !filtered;
      const sug = document.getElementById("nm-sugg");
      if (sug) {
        sug.textContent = ""; sug.hidden = true;
        if (!matched.length && text) {
          const tags = [...new Set(cards.flatMap(c => c.dataset.tags.split("|").filter(Boolean)))];
          const ws = text.split(/\s+/).filter(w => w.length > 2);
          const pick = tags.map(t => [Math.min(...ws.map(w => t.includes(w) || w.includes(t) ? 0 : near(w, t))), t]).filter(x => x[0] <= 2).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]);
          if (pick.length) {
            sug.append("Try a tag: ");
            pick.forEach(t => { const b = document.createElement("button"); b.type = "button"; b.className = "tag"; b.textContent = "#" + t; b.addEventListener("click", () => { st.q = ""; q.value = ""; st.tag = t; apply(); }); sug.append(b, " "); });
            sug.hidden = false;
          }
        }
      }
      status.textContent = filtered ? `${matched.length} of ${cards.length}${st.tag ? " · #" + st.tag : ""}${text ? " · “" + st.q.trim() + "”" : ""}` : `${cards.length} on file`;
      syncUrl();
    }

    document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { st.type = c.dataset.type; apply(); }));
    document.querySelectorAll(".tagline .tag[data-tag]").forEach(t => t.addEventListener("click", () => { st.tag = st.tag === t.dataset.tag ? "" : t.dataset.tag; apply(); }));
    const more = document.getElementById("tag-more");
    if (more) more.addEventListener("click", () => {
      const line = document.getElementById("tagline"), open = line.classList.toggle("open");
      more.setAttribute("aria-expanded", String(open));
      more.textContent = open ? "− fewer tags" : more.dataset.label;
    });
    if (more) more.dataset.label = more.textContent;
    if (moreBtn) moreBtn.addEventListener("click", () => { limit += PAGE; apply(true); });
    // The box in the top bar hands its text over here; a new search starts from every type and tag
    Search.onHome = (text) => {
      st.q = text; q.value = text; st.tag = ""; st.type = "all"; apply();
      document.getElementById("browse").scrollIntoView({ block: "start" });
    };
    q.addEventListener("search", () => { if (!q.value && st.q) { st.q = ""; apply(); } });
    sort.addEventListener("change", () => { st.sort = sort.value; apply(); });
    const clearAll = () => { st.q = ""; q.value = ""; st.tag = ""; st.type = "all"; apply(); };
    ["st-clear", "nm-clear"].forEach(id => { const b = document.getElementById(id); if (b) b.addEventListener("click", clearAll); });
    apply();
  }

  // ── Copy link / citation ──
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
    catch { b.textContent = "Copy failed"; }
    setTimeout(() => { b.textContent = label; }, 1600);
  }));

  // ── Lightbox: click any image, step through all of them with ← → ──
  const lb = document.getElementById("lightbox");
  if (lb && lb.showModal) {
    const img = lb.querySelector("img"), dl = document.getElementById("lightbox-dl");
    const prev = document.getElementById("lb-prev"), next = document.getElementById("lb-next"), count = document.getElementById("lb-count");
    let list = [], at = 0;
    const collect = () => [...document.querySelectorAll(".figs .zoom, .entry .body img, .embed-launch img")]
      .filter((el) => !el.closest(".embed-launch"))
      .map((el) => ({ src: el.dataset.full || el.currentSrc || el.src, alt: (el.querySelector && el.querySelector("img") ? el.querySelector("img").alt : el.alt) || "" }));
    // Zoom and pan: wheel, pinch, double-click / double-tap, drag
    let z = 1, tx = 0, ty = 0;
    const ptrs = new Map(); let pinch0 = 0, z0 = 1, last = null, lastTap = 0;
    const paint = () => { img.style.transform = z > 1 ? `translate(${tx}px,${ty}px) scale(${z})` : ""; img.classList.toggle("zoomed", z > 1); };
    // Pan limits follow the visible picture, which on phones is smaller than its full-screen box
    const clampPan = () => { const w = img.offsetWidth, h = img.offsetHeight, s = Math.min(w / (img.naturalWidth || w), h / (img.naturalHeight || h)) || 1, mx = Math.max(0, ((img.naturalWidth || w) * s * z - w) / 2), my = Math.max(0, ((img.naturalHeight || h) * s * z - h) / 2); tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
    const zoomAt = (nz, cx, cy) => {
      nz = Math.max(1, Math.min(6, nz));
      const r = img.getBoundingClientRect(), ox = cx - (r.left + r.width / 2), oy = cy - (r.top + r.height / 2);
      tx = tx - ox * (nz / z - 1); ty = ty - oy * (nz / z - 1); z = nz;
      if (z === 1) { tx = ty = 0; } clampPan(); paint();
    };
    const mid = (f) => { const r = img.getBoundingClientRect(); zoomAt(z * f, r.left + r.width / 2 - tx, r.top + r.height / 2 - ty); };
    document.getElementById("lb-in").addEventListener("click", () => mid(1.6));
    document.getElementById("lb-out").addEventListener("click", () => mid(1 / 1.6));
    document.getElementById("lb-hint").hidden = !matchMedia("(pointer: coarse)").matches;
    const resetZoom = () => { z = 1; tx = ty = 0; paint(); };
    img.addEventListener("wheel", (e) => { e.preventDefault(); zoomAt(z * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX, e.clientY); }, { passive: false });
    img.addEventListener("dblclick", (e) => { zoomAt(z > 1 ? 1 : 2.5, e.clientX, e.clientY); });
    img.addEventListener("pointerdown", (e) => {
      img.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = z; }
      last = [e.clientX, e.clientY];
      if (e.pointerType === "touch" && ptrs.size === 1) { const now = Date.now(); if (now - lastTap < 300) zoomAt(z > 1 ? 1 : 2.5, e.clientX, e.clientY); lastTap = now; }
    });
    img.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(z0 * d / pinch0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; }
      if (z > 1 && last) { tx += e.clientX - last[0]; ty += e.clientY - last[1]; clampPan(); paint(); }
      last = [e.clientX, e.clientY];
    });
    const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; last = ptrs.size ? [...ptrs.values()][0] : null; };
    img.addEventListener("pointerup", up); img.addEventListener("pointercancel", up);
    lb.addEventListener("close", resetZoom);
    const show = (i) => {
      resetZoom();
      at = Math.max(0, Math.min(list.length - 1, i));
      img.src = list[at].src; img.alt = list[at].alt; dl.href = list[at].src;
      count.textContent = list.length > 1 ? (at + 1) + " / " + list.length : "";
      prev.disabled = at === 0; next.disabled = at === list.length - 1;
      prev.hidden = next.hidden = list.length < 2;
    };
    const open = (src) => { list = collect(); const i = list.findIndex((x) => x.src === src); show(i < 0 ? 0 : i); if (!lb.open) lb.showModal(); };
    document.querySelectorAll(".zoom").forEach((z) => z.addEventListener("click", () => open(z.dataset.full)));
    document.addEventListener("click", (e) => { const t = e.target; if (t.tagName === "IMG" && t.closest(".entry .body")) open(t.currentSrc || t.src); });
    prev.addEventListener("click", () => show(at - 1));
    next.addEventListener("click", () => show(at + 1));
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" && z === 1) { e.preventDefault(); show(at - 1); }
      if (e.key === "ArrowRight" && z === 1) { e.preventDefault(); show(at + 1); }
      if (e.key === "+" || e.key === "=") zoomAt(z * 1.25, innerWidth / 2, innerHeight / 2);
      if (e.key === "-") zoomAt(z * 0.8, innerWidth / 2, innerHeight / 2);
      if (e.key === "0") resetZoom();
    });
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  }
})();

// ── Visit counter (GoatCounter) ──
(() => {
  const code = document.body.dataset.gc;
  if (!code || !/^[a-z0-9-]+$/i.test(code)) return;
  document.querySelectorAll("[data-views]").forEach(async (box) => {
    const path = box.dataset.views === "TOTAL" ? "TOTAL" : encodeURIComponent(location.pathname);
    let count = "0";
    try {
      const r = await fetch(`https://${code}.goatcounter.com/counter/${path}.json`);
      if (r.ok) { const j = await r.json(); count = String(j.count || "0").trim(); }
      else if (r.status !== 404) return; // 404 just means no visits recorded yet
    } catch { return; }
    const out = box.querySelector("b, dd");
    out.textContent = count;
    box.hidden = false;
  });
})();

// ── Interactive embeds: load the scene only when asked ──
document.querySelectorAll(".embed").forEach((fig) => {
  const btn = fig.querySelector(".embed-launch");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const f = document.createElement("iframe");
    f.src = fig.dataset.src; f.title = btn.getAttribute("aria-label") || "Interactive";
    f.setAttribute("allow", "fullscreen"); f.setAttribute("loading", "eager");
    f.addEventListener("load", () => {
      try { f.contentDocument.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = "_blank"; a.rel = "noopener"; }); } catch (e) {}
    });
    btn.replaceWith(f); f.focus();
  });
});

// ── Year timeline: click a year to open its events ──
(() => {
  const tabs = [...document.querySelectorAll(".ybtn")];
  if (!tabs.length) return;
  const wrap = document.querySelector(".yrail-wrap");
  const show = (btn, focus, first) => {
    tabs.forEach((t) => {
      const on = t === btn;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById("year-" + t.dataset.y).hidden = !on;
    });
    // move only the rail, never the page
    wrap.scrollTo({ left: btn.offsetLeft - (wrap.clientWidth - btn.offsetWidth) / 2, behavior: first || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    bars.forEach((b) => b.el.classList.toggle("on", b.y === +btn.dataset.y));
    if (focus) btn.focus();
    if (!first) history.replaceState(null, "", "#y" + btn.dataset.y);
    const k = tabs.indexOf(btn);
    if (prev) prev.disabled = k === 0;
    if (next) next.disabled = k === tabs.length - 1;
  };
  const prev = document.querySelector(".ystep.prev"), next = document.querySelector(".ystep.next");
  // Overview: one bar per calendar year, height = number of events (square-root scale so quiet years stay visible)
  const hist = document.getElementById("yhist"), bars = [];
  if (hist) {
    const y0 = +tabs[0].dataset.y, y1 = +tabs[tabs.length - 1].dataset.y, max = Math.max(...tabs.map((t) => +t.dataset.n));
    for (let y = y0; y <= y1; y++) {
      const t = tabs.find((b) => +b.dataset.y === y), el = document.createElement("i"), n = t ? +t.dataset.n : 0;
      el.style.setProperty("--h", n ? (Math.sqrt(n / max) * 100).toFixed(1) + "%" : "0%");
      if (t && t.classList.contains("future")) el.classList.add("future");
      if (n) el.title = `${y}: ${n} ${n === 1 ? "event" : "events"}`;
      if (y % 10 === 0) { const s = document.createElement("span"); s.textContent = y; el.append(s); }
      hist.append(el); bars.push({ y, el });
    }
    const pick = (e) => {
      const r = hist.getBoundingClientRect(), y = y0 + (e.clientX - r.left) / r.width * (y1 - y0 + 1) - .5;
      const t = tabs.reduce((a, b) => Math.abs(b.dataset.y - y) < Math.abs(a.dataset.y - y) ? b : a);
      if (t.getAttribute("aria-selected") !== "true") show(t);
    };
    let down = false;
    hist.addEventListener("pointerdown", (e) => { down = true; hist.setPointerCapture(e.pointerId); pick(e); });
    hist.addEventListener("pointermove", (e) => { if (down) pick(e); });
    ["pointerup", "pointercancel"].forEach((k) => hist.addEventListener(k, () => { down = false; }));
  }
  const step = (d) => { const k = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"); show(tabs[Math.max(0, Math.min(tabs.length - 1, k + d))]); };
  if (prev) prev.addEventListener("click", () => step(-1));
  if (next) next.addEventListener("click", () => step(1));
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
      if (j === null) return;
      e.preventDefault(); show(tabs[Math.max(0, Math.min(tabs.length - 1, j))], true);
    });
  });
  const fromHash = tabs.find((t) => "#y" + t.dataset.y === location.hash);
  // Open on the busiest of the last five years
  const now = new Date().getFullYear(), past = tabs.filter((t) => +t.dataset.y <= now);
  const recent = past.filter((t) => +t.dataset.y > now - 5).sort((a, b) => b.dataset.n - a.dataset.n)[0];
  show(fromHash || recent || past[past.length - 1] || tabs[0], false, true);
  // Busy years: first dozen events, the rest on request
  document.querySelectorAll(".ypanel").forEach((p) => {
    const ev = [...p.querySelectorAll(".yev")]; if (ev.length <= 15) return;
    ev.slice(12).forEach((e) => { e.hidden = true; });
    const b = document.createElement("button"); b.type = "button"; b.className = "btn yall"; b.textContent = `Show all ${ev.length} events`;
    b.addEventListener("click", () => { ev.forEach((e) => { e.hidden = false; }); b.remove(); ev[12].querySelector("a").focus({ preventScroll: true }); });
    p.append(b);
  });
})();

// ── Series route: open beside the thread on wide screens, folded on phones ──
(() => {
  const sr = document.getElementById("series-rail");
  if (sr && window.matchMedia("(max-width: 1000px)").matches) sr.open = false;
})();

// ── Theme toggle (follows the system until the reader picks) ──
(() => {
  const btn = document.getElementById("theme-toggle"); if (!btn) return;
  const root = document.documentElement, mq = window.matchMedia("(prefers-color-scheme: dark)");
  const current = () => root.getAttribute("data-theme") || (mq.matches ? "dark" : "light");
  const paint = () => { const d = current() === "dark"; btn.textContent = d ? "☀" : "☾"; btn.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode"); };
  btn.addEventListener("click", () => {
    const n = current() === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n);
    try { localStorage.setItem("theme", n); } catch (e) {}
    paint();
  });
  mq.addEventListener && mq.addEventListener("change", paint); paint();
})();

// ── Images: soften in dark mode; put runs of tweet images side by side ──
(() => {
  document.querySelectorAll(".entry .body img, .figs img, .card .thumb, .yopen img, .tl-item img").forEach((i) => i.classList.add("dimmable"));
  const onlyImg = (el) => el && el.tagName === "P" && el.children.length === 1 && el.children[0].tagName === "IMG" && el.textContent.trim() === "";
  document.querySelectorAll(".post-txt, .entry .body:not(.thread)").forEach((box) => {
    const kids = [...box.children]; let run = [];
    const flush = () => {
      if (run.length > 1) {
        const g = document.createElement("div");
        g.className = "imggrid n" + run.length;
        run[0].before(g);
        const imgs = run.map((p) => { const i = p.firstElementChild; p.remove(); return i; });
        // rows of up to 3, as even as possible (4 → 2+2, 5 → 3+2, 7 → 3+2+2)
        const rows = Math.ceil(imgs.length / 3), base = Math.floor(imgs.length / rows), extra = imgs.length % rows;
        let at = 0;
        for (let r = 0; r < rows; r++) {
          const row = document.createElement("div"); row.className = "imgrow";
          const take = base + (r < extra ? 1 : 0);
          imgs.slice(at, at + take).forEach((i) => {
            const fit = () => { if (i.naturalWidth) { const ar = i.naturalWidth / i.naturalHeight; i.style.flex = ar + " 1 0"; i.style.aspectRatio = ar; } };
            if (i.complete) fit(); else i.addEventListener("load", fit, { once: true });
            row.appendChild(i);
          });
          at += take; g.appendChild(row);
        }
      }
      run = [];
    };
    kids.forEach((k) => { if (onlyImg(k)) run.push(k); else flush(); });
    flush();
  });
})();

// ── Reading progress + back to top (entry pages) ──
(() => {
  const bar = document.getElementById("readbar"), top = document.getElementById("totop");
  if (!bar && !top) return;
  let ticking = false;
  const update = () => {
    const h = document.documentElement.scrollHeight - innerHeight, y = scrollY;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0) + ")";
    if (top) top.classList.toggle("show", y > 1400);
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update); update();
  if (top) top.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
})();

// ── Contact email: assembled only when a reader asks for it ──
document.querySelectorAll(".email-reveal").forEach((box) => {
  const btn = box.querySelector(".email-btn"); if (!btn) return;
  btn.addEventListener("click", () => {
    const [domain, user] = box.dataset.e.split("").reverse().join("").split("|");
    const addr = user + "@" + domain;
    const a = document.createElement("a"); a.className = "email-addr"; a.href = "mailto:" + addr; a.textContent = addr;
    const copy = document.createElement("button"); copy.className = "btn"; copy.type = "button"; copy.textContent = "Copy";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(addr); copy.textContent = "Copied"; }
      catch (e) { const r = document.createRange(); r.selectNodeContents(a); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = "Selected"; }
      setTimeout(() => { copy.textContent = "Copy"; }, 1600);
    });
    box.replaceChildren(a, copy); a.focus();
  });
});

// ── Glossary: explain acronyms on entry pages (first use of each), and filter the glossary page ──
(() => {
  const glossRoots = [...document.querySelectorAll(".entry .body")];
  if (glossRoots.length) {
    fetch("/assets/data/glossary.json").then(r => r.ok ? r.json() : []).then(list => {
      if (!list.length) return;
      const byTerm = new Map(list.map(g => [g.term, g]));
      const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const terms = [...byTerm.keys()].sort((a, b) => b.length - a.length).map(esc);
      const re = new RegExp("(?<![A-Za-z0-9/&-])(" + terms.join("|") + ")s?(?![A-Za-z0-9&]|-[A-Za-z0-9])", "g");
      const seen = new Set();
      const skip = (n) => n.parentElement && n.parentElement.closest("a, code, pre, abbr, h1, h2, h3, button, .n, figcaption, script, style");
      glossRoots.forEach(root => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(node => {
          if (skip(node)) return;
          const text = node.nodeValue; re.lastIndex = 0;
          let m, last = 0, frag = null;
          while ((m = re.exec(text))) {
            const term = m[1]; if (seen.has(term)) continue;
            seen.add(term);
            frag = frag || document.createDocumentFragment();
            frag.appendChild(document.createTextNode(text.slice(last, m.index)));
            const ab = document.createElement("abbr");
            ab.className = "gl"; ab.tabIndex = 0; ab.textContent = m[0]; ab.dataset.term = term;
            ab.setAttribute("aria-label", m[0] + ": " + byTerm.get(term).full);
            frag.appendChild(ab); last = m.index + m[0].length;
          }
          if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.replaceWith(frag); }
        });
      });
      const tip = document.createElement("div");
      tip.className = "gtip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
      document.body.appendChild(tip);
      let cur = null, hideT;
      const show = (ab) => {
        clearTimeout(hideT); cur = ab;
        const g = byTerm.get(ab.dataset.term), slug = g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        tip.innerHTML = "";
        const h = document.createElement("b"); h.textContent = g.term; tip.appendChild(h);
        const f = document.createElement("span"); f.className = "gfull"; f.textContent = g.full; tip.appendChild(f);
        if (g.def) { const d = document.createElement("p"); d.textContent = g.def; tip.appendChild(d); }
        const a = document.createElement("a"); a.href = "/glossary/#" + slug; a.textContent = "Glossary →"; tip.appendChild(a);
        tip.hidden = false;
        const r = ab.getBoundingClientRect(), w = tip.offsetWidth, hgt = tip.offsetHeight;
        const x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8);
        let y = r.top - hgt - 8; if (y < 8) y = r.bottom + 8;
        tip.style.left = (x + scrollX) + "px"; tip.style.top = (y + scrollY) + "px";
      };
      const hide = () => { hideT = setTimeout(() => { tip.hidden = true; cur = null; }, 150); };
      const hover = matchMedia("(hover: hover)");
      document.addEventListener("mouseover", e => { if (!hover.matches) return; const ab = e.target.closest && e.target.closest("abbr.gl"); if (ab) show(ab); });
      document.addEventListener("mouseout", e => { if (!hover.matches) return; const ab = e.target.closest && e.target.closest("abbr.gl"); if (ab) hide(); });
      tip.addEventListener("mouseenter", () => clearTimeout(hideT));
      tip.addEventListener("mouseleave", () => { if (hover.matches) hide(); });
      document.addEventListener("keyup", e => { if (e.key === "Tab" && e.target.matches && e.target.matches("abbr.gl")) show(e.target); });
      document.addEventListener("click", e => {
        const ab = e.target.closest && e.target.closest("abbr.gl");
        if (ab) { if (!hover.matches && cur === ab && !tip.hidden) { tip.hidden = true; cur = null; } else show(ab); }
        else if (!tip.contains(e.target)) { tip.hidden = true; cur = null; }
      });
      document.addEventListener("keydown", e => { if (e.key === "Escape") { tip.hidden = true; cur = null; } });
    }).catch(() => {});
  }
  const gq = document.getElementById("gq");
  if (gq) {
    const items = [...document.querySelectorAll(".gitem")], gs = document.getElementById("gstatus");
    gq.addEventListener("input", () => {
      const w = gq.value.trim().toLowerCase(); let n = 0;
      items.forEach(it => { const ok = !w || it.dataset.s.includes(w); it.hidden = !ok; if (ok) n++; });
      gs.textContent = w ? `${n} of ${items.length} terms` : "";
    });
    if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.classList.add("hit-term"); }
  }
})();

// ── Thumbnails: show drawings and charts (mostly white edges) whole instead of cropped ──
(() => {
  const c = document.createElement("canvas"); c.width = 40; c.height = 24;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const check = (img) => {
    try {
      ctx.clearRect(0, 0, 40, 24); ctx.drawImage(img, 0, 0, 40, 24);
      const d = ctx.getImageData(0, 0, 40, 24).data; let edge = 0, light = 0;
      for (let y = 0; y < 24; y++) for (let x = 0; x < 40; x++) {
        if (x > 1 && x < 38 && y > 1 && y < 22) continue;
        const k = (y * 40 + x) * 4, r = d[k], g = d[k + 1], b = d[k + 2]; edge++;
        if (Math.min(r, g, b) > 222 && Math.max(r, g, b) - Math.min(r, g, b) < 24) light++;
      }
      if (light / edge > 0.6) { img.classList.add("fit"); trim(img); }
    } catch (e) { /* cross-origin or not decoded: leave as is */ }
  };
  // Wide charts with big white margins shrink to strips: crop the margins so the content fills the card
  const trim = (img) => {
    try {
      const W = img.naturalWidth, H = img.naturalHeight, s = Math.min(1, 300 / W), w = Math.round(W * s), h = Math.round(H * s);
      const t = document.createElement("canvas"); t.width = w; t.height = h;
      const x = t.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
        const k = (y * w + i) * 4; if (Math.min(d[k], d[k + 1], d[k + 2]) < 215) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 <= x0 || y1 <= y0) return;
      const pad = 4; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      const cw = (x1 - x0) / s, ch = (y1 - y0) / s;
      if (cw * ch > W * H * 0.85) return;
      const out = document.createElement("canvas"), k = Math.min(1, 900 / cw); out.width = Math.round(cw * k); out.height = Math.round(ch * k);
      const o = out.getContext("2d"); o.fillStyle = "#fff"; o.fillRect(0, 0, out.width, out.height);
      o.drawImage(img, x0 / s, y0 / s, cw, ch, 0, 0, out.width, out.height);
      img.src = out.toDataURL("image/jpeg", 0.85);
    } catch (e) { /* leave as is */ }
  };
  document.querySelectorAll("img.thumb:not(.cover)").forEach((img) => {
    if (img.complete && img.naturalWidth) check(img); else img.addEventListener("load", () => check(img), { once: true });
  });
})();

// ── Series shelf: show all ──
(() => {
  const b = document.getElementById("series-more"), list = document.querySelector(".serieslist");
  if (!b || !list) return;
  if (+b.dataset.n <= 6) b.parentElement.classList.add("fits");
  b.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    b.setAttribute("aria-expanded", open);
    b.textContent = open ? "Show fewer series" : "Show all " + b.dataset.n + " series";
    if (!open) list.scrollIntoView({ block: "nearest" });
  });
})();

// ── Before / after slider ──
document.querySelectorAll(".compare .cmp").forEach((box) => {
  const r = box.querySelector(".cmp-r");
  const set = (v) => { box.style.setProperty("--pos", v + "%"); };
  r.addEventListener("input", () => set(r.value));
  // Tap or drag anywhere on the image, not only on the handle
  let drag = false;
  const at = (e) => { const b = box.getBoundingClientRect(); const v = Math.max(0, Math.min(100, (e.clientX - b.left) / b.width * 100)); r.value = v; set(v); };
  box.addEventListener("pointerdown", (e) => { if (e.target === r) return; drag = true; box.setPointerCapture(e.pointerId); at(e); });
  box.addEventListener("pointermove", (e) => { if (drag) at(e); });
  box.addEventListener("pointerup", () => { drag = false; });
});

// ── On this day: entries posted on today's date in earlier years (or nearby dates) ──
(() => {
  const box = document.getElementById("otd"), list = document.getElementById("otd-list"), sub = document.getElementById("otd-sub");
  const grid = document.getElementById("grid");
  if (!box || !grid) return;
  const now = new Date(), Y = now.getFullYear();
  const cards = [...grid.querySelectorAll(".card")].filter(c => c.dataset.type !== "historical" && c.dataset.date);
  const doy = (y, m, d) => (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5;
  const today = doy(Y, now.getMonth() + 1, now.getDate());
  const scored = cards.map(c => { const [y, m, d] = c.dataset.date.split("-").map(Number); return { c, y, gap: Math.abs(doy(Y, m, d) - today) }; }).filter(x => x.y < Y);
  let pick = scored.filter(x => x.gap === 0), label = "posted on " + now.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) + " in earlier years";
  if (!pick.length) { pick = scored.filter(x => x.gap <= 4); label = "posted around this date in earlier years"; }
  if (!pick.length) {
    // Fall back to a different older entry each day
    const old = cards.filter(c => (now - new Date(c.dataset.date)) / 864e5 > 120);
    if (!old.length) return;
    pick = [{ c: old[(Y * 400 + today) % old.length], y: 0 }]; label = "from the archive · a different one each day";
  }
  pick.sort((a, b) => a.gap - b.gap || b.y - a.y);
  if (pick.length === 1) {
    // Just one: a slim line instead of a whole section
    const x = pick[0], c = x.c, k = c.querySelector(".kind");
    box.classList.add("one");
    const p = document.createElement("p"); p.className = "otd-line";
    const lab = document.createElement("span"); lab.className = "mono"; lab.textContent = x.y ? "On this day · " + (Y - x.y) + (Y - x.y === 1 ? " year ago" : " years ago") : "From the archive";
    const a = document.createElement("a"); a.className = "k-" + c.dataset.type; a.href = c.getAttribute("href");
    const kk = document.createElement("span"); kk.className = "kind mono " + c.dataset.type; kk.textContent = k ? k.textContent.split(" · ")[0] : "";
    const b = document.createElement("b"); b.textContent = c.dataset.title;
    a.append(kk, " ", b, " →"); p.append(lab, a); list.replaceWith(p); box.hidden = false;
    return;
  }
  pick.slice(0, 3).forEach(x => {
    const c = x.c, a = document.createElement("a");
    a.className = "otd-item k-" + c.dataset.type; a.href = c.getAttribute("href");
    const t = c.querySelector(".thumb"), k = c.querySelector(".kind");
    if (t) { const i = document.createElement("img"); i.src = c.querySelector(".thumb").getAttribute("src"); i.alt = ""; i.loading = "lazy"; a.append(i); }
    const s = document.createElement("span"); s.className = "otd-txt";
    const m = document.createElement("span"); m.className = "otd-meta mono"; m.textContent = (x.y ? (Y - x.y) + (Y - x.y === 1 ? " year ago" : " years ago") + " · " : "") + (k ? k.textContent : "");
    const b = document.createElement("b"); b.textContent = c.dataset.title;
    s.append(m, b); a.append(s); list.append(a);
  });
  sub.textContent = label; box.hidden = false;
})();

// Phone menu
(() => {
  const b = document.getElementById("menu-btn"), bar = document.querySelector(".topbar");
  if (!b || !bar) return;
  b.addEventListener("click", () => { const o = bar.classList.toggle("open"); b.setAttribute("aria-expanded", String(o)); b.textContent = o ? "Close" : "Menu"; });
})();

// ── Topic pages: filter by type and tag, show a dozen at a time ──
(() => {
  const grid = document.getElementById("topic-grid"); if (!grid) return;
  const cards = [...grid.querySelectorAll(".card")], tags = [...document.querySelectorAll("#tp-tags .tag")];
  const chips = [...document.querySelectorAll("#topic-tools .chip")], more = document.getElementById("tp-more");
  const status = document.getElementById("tp-status"), clear = document.getElementById("tp-clear"), none = document.getElementById("tp-none");
  const PAGE = matchMedia("(max-width: 640px)").matches ? 6 : 12, ps = new URLSearchParams(location.search);
  const has = (c, t) => c.dataset.tags.includes("|" + t + "|");
  const st = { type: chips.some((c) => c.dataset.type === ps.get("type")) ? ps.get("type") : "all", tag: tags.some((t) => t.dataset.tag === ps.get("tag")) ? ps.get("tag") : "" };
  let limit = PAGE;
  tags.forEach((t) => {
    const n = cards.filter((c) => has(c, t.dataset.tag)).length;
    if (!n) { t.hidden = true; return; }
    t.insertAdjacentHTML("beforeend", ` <span class="tagn">${n}</span>`); t.setAttribute("role", "button");
    t.addEventListener("keydown", (e) => { if (e.key === " ") { e.preventDefault(); t.click(); } });
  });
  const apply = (keep) => {
    if (!keep) limit = PAGE;
    const hits = cards.filter((c) => (st.type === "all" || c.dataset.type === st.type) && (!st.tag || has(c, st.tag)));
    const on = new Set(hits.slice(0, limit)); cards.forEach((c) => { c.hidden = !on.has(c); });
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.type === st.type)));
    tags.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.tag === st.tag)));
    const filtered = st.type !== "all" || !!st.tag, left = hits.length - on.size;
    status.textContent = filtered ? `${hits.length} of ${cards.length}` : ""; clear.hidden = !filtered; none.hidden = hits.length > 0;
    more.hidden = left <= 0; more.textContent = `Show ${Math.min(left, PAGE)} more · ${left} left`;
    const q = new URLSearchParams(); if (st.type !== "all") q.set("type", st.type); if (st.tag) q.set("tag", st.tag);
    history.replaceState(null, "", location.pathname + (q.size ? "?" + q : "") + location.hash);
  };
  chips.forEach((c) => c.addEventListener("click", () => { st.type = c.dataset.type; apply(); }));
  tags.forEach((t) => t.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); st.tag = st.tag === t.dataset.tag ? "" : t.dataset.tag; apply(); }));
  clear.addEventListener("click", () => { st.type = "all"; st.tag = ""; apply(); });
  more.addEventListener("click", () => { const next = limit; limit += PAGE; apply(true); const c = cards.filter((x) => !x.hidden)[next]; if (c) c.focus({ preventScroll: true }); });
  document.getElementById("topic-tools").hidden = false; apply();
})();

// ── Entry side panel (wide screens): contents that follow you, plus the key dates ──
(() => {
  const rail = document.getElementById("rail-extra"), main = document.querySelector(".entry-main"); if (!rail || !main) return;
  const items = [], add = (el, label, sub) => { if (el) { if (!el.id) el.id = "s-" + items.length; items.push({ el, label, sub }); } };
  add(main.querySelector(".embed"), "3D interactive");
  const figs = main.querySelectorAll(".figs figure").length;
  add(main.querySelector(".figs"), figs > 1 ? `Figures (${figs})` : "Figure");
  add(main.querySelector(".compare"), "Before and after");
  const posts = main.querySelectorAll(".thread .post").length;
  add(main.querySelector(".body"), posts ? `Thread (${posts} posts)` : "Notes");
  main.querySelectorAll(".body h2, .body h3").forEach((h) => add(h, h.textContent.trim(), true));
  const src = document.getElementById("sources"); add(src, `Sources (${main.querySelectorAll(".sources > li").length})`);
  add(document.getElementById("related"), "Related entries");
  if (items.length > 1) {
    const nav = document.createElement("nav"); nav.className = "toc"; nav.setAttribute("aria-label", "On this page"); nav.dataset.pagefindIgnore = "all";
    const h = document.createElement("p"); h.className = "rail-h mono"; h.textContent = "On this page"; nav.append(h);
    const ol = document.createElement("ol"); nav.append(ol);
    items.forEach((i) => { const li = document.createElement("li"), a = document.createElement("a"); if (i.sub) li.className = "sub"; a.href = "#" + i.el.id; a.textContent = i.label; li.append(a); ol.append(li); i.a = a; });
    rail.append(nav);
    let tick = 0;
    const spy = () => {
      tick = 0; let cur = items[0];
      items.forEach((i) => { if (i.el.getBoundingClientRect().top < 160) cur = i; });
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) cur = items[items.length - 1];
      items.forEach((i) => { if (i === cur) i.a.setAttribute("aria-current", "true"); else i.a.removeAttribute("aria-current"); });
    };
    addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(spy); }, { passive: true }); spy();
  }
  // Key dates sit in the panel when there is room, and in the article otherwise
  const kd = document.getElementById("kd-box"), home = document.getElementById("kd-home"), mq = matchMedia("(min-width: 1001px)");
  if (kd) { const place = () => (mq.matches ? rail : home).append(kd); place(); mq.addEventListener("change", place); }
})();

// ── Top bar search: results as you type, full-screen on phones ──
(() => {
  const form = document.getElementById("site-search"), q = document.getElementById("q"); if (!form || !q) return;
  const pop = document.getElementById("ts-pop"), list = document.getElementById("ts-list"), note = document.getElementById("ts-note"), all = document.getElementById("ts-all");
  const btn = document.getElementById("search-btn"), root = document.documentElement, small = matchMedia("(max-width: 900px)");
  const label = { thread: "Thread", chart: "Chart", historical: "Historical", interactive: "Interactive", satellite: "Satellite" };
  let data = null, vocab, active = -1, run = 0, timer = 0;
  const load = () => data || (data = fetch(form.dataset.index || "/search.json").then(r => { if (!r.ok) throw 0; return r.json(); })
    .then(d => { vocab = Search.vocabOf(d.map(e => e.t + " " + e.g.replace(/\|/g, " ") + " " + e.s)); return d; }).catch(() => { data = null; return null; }));
  const setActive = (i) => {
    const o = [...list.children]; active = o.length ? (i + o.length + 1) % (o.length + 1) : -1; if (active === o.length) active = -1;
    o.forEach((el, k) => el.setAttribute("aria-selected", String(k === active)));
    if (active >= 0) { q.setAttribute("aria-activedescendant", o[active].id); o[active].scrollIntoView({ block: "nearest" }); } else q.removeAttribute("aria-activedescendant");
  };
  const showPop = (on) => { pop.hidden = !on; q.setAttribute("aria-expanded", String(on)); if (!on) { active = -1; q.removeAttribute("aria-activedescendant"); } };
  const mark = (el, text, words) => {
    const ws = words.flat().filter(w => w.length > 1).sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!ws.length) { el.textContent = text; return; }
    text.split(new RegExp("(" + ws.join("|") + ")", "gi")).forEach((part, i) => { if (i % 2) { const m = document.createElement("mark"); m.textContent = part; el.append(m); } else el.append(part); });
  };
  const draw = (d, text, hits) => {
    const words = text.split(/\s+/).filter(Boolean).map(Search.variants(vocab)), rank = hits ? [...hits.keys()] : [];
    const found = d.filter(e => (hits && hits.has(e.u)) || words.every(vs => vs.some(w => e.x.includes(w))))
      .map(e => [Search.score(words, e.t, e.g + " " + e.s, e.u, rank), e]).sort((a, b) => b[0] - a[0] || b[1].d.localeCompare(a[1].d)).map(x => x[1]);
    const keep = active >= 0 && list.children[active] ? list.children[active].getAttribute("href") : "";
    list.textContent = "";
    found.slice(0, small.matches ? 12 : 6).forEach((e, i) => {
      const a = document.createElement("a"); a.className = "ts-item"; a.id = "ts-" + i; a.href = e.u; a.setAttribute("role", "option"); a.setAttribute("aria-selected", "false"); a.tabIndex = -1;
      const pic = document.createElement("span"); pic.className = "ts-pic";
      if (e.i) { const im = document.createElement("img"); im.src = e.i; im.alt = ""; im.width = 72; im.height = 48; im.onerror = () => im.remove(); pic.append(im); }
      const tx = document.createElement("span"); tx.className = "ts-tx";
      const b = document.createElement("b"); mark(b, e.t, words);
      const m = document.createElement("span"); m.className = "ts-meta mono"; const k = document.createElement("span"); k.className = "kind " + e.k; k.textContent = e.c + " · " + (label[e.k] || "Thread"); m.append(k, " · " + e.w);
      tx.append(b, m); a.append(pic, tx); list.append(a);
    });
    active = -1; if (keep) { const i = [...list.children].findIndex(a => a.getAttribute("href") === keep); if (i >= 0) setActive(i); }
    note.textContent = found.length ? "" : "No entries match. Try fewer words or a ship, aircraft or programme name.";
    all.hidden = !found.length; all.textContent = found.length === 1 ? "See the result on the archive page →" : `See all ${found.length} results →`;
    showPop(true);
  };
  const update = async () => {
    const text = q.value.trim().toLowerCase(), id = ++run;
    if (!text) { list.textContent = ""; all.hidden = true; note.textContent = "Searches titles, tags and the full text of every entry."; showPop(small.matches); return; }
    const d = await load(); if (id !== run) return;
    if (!d) { list.textContent = ""; note.textContent = "Quick results didn't load. Press Enter to search the archive."; all.hidden = true; showPop(true); return; }
    draw(d, text, null);
    const hits = await Search.fullText(text, vocab); if (id === run && hits) draw(d, text, hits);
  };
  const open = () => {
    if (small.matches) { form.classList.add("open"); root.classList.add("searching-all"); if (btn) btn.setAttribute("aria-expanded", "true"); }
    q.focus(); q.select();
  };
  const close = (back) => {
    run++; clearTimeout(timer); showPop(false); const was = form.classList.contains("open");
    form.classList.remove("open"); root.classList.remove("searching-all"); if (btn) btn.setAttribute("aria-expanded", "false");
    if (was) { q.blur(); if (back && btn) btn.focus(); }
  };
  q.addEventListener("focus", () => { load(); Search.load(); update(); });
  q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(update, 110); });
  q.addEventListener("keydown", (e) => {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (!pop.hidden && list.children.length) { e.preventDefault(); setActive(active + (e.key === "ArrowDown" ? 1 : -1)); } }
    else if (e.key === "Escape") { e.preventDefault(); if (pop.hidden) q.blur(); close(true); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); list.children[active].click(); }
  });
  form.addEventListener("submit", (e) => {
    const text = q.value.trim();
    if (!Search.onHome) { if (!text) e.preventDefault(); return; }
    e.preventDefault(); close(false); q.blur(); Search.onHome(text);
  });
  // Clicking away or tabbing out closes the list; the phone overlay stays until Close
  document.addEventListener("pointerdown", (e) => { if (!form.contains(e.target) && !small.matches) showPop(false); });
  form.addEventListener("focusout", (e) => { if (!small.matches && e.relatedTarget && !form.contains(e.relatedTarget)) showPop(false); });
  if (btn) btn.addEventListener("click", open);
  document.getElementById("ts-close").addEventListener("click", () => close(true));
  small.addEventListener("change", () => close(false));
  addEventListener("pageshow", (e) => { if (e.persisted) close(false); });
  // "/" opens search on any page
  document.addEventListener("keydown", (e) => {
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (e.key !== "/" || typing || e.metaKey || e.ctrlKey || document.querySelector("dialog[open]")) return;
    e.preventDefault(); open();
  });
  if (new URLSearchParams(location.search).get("focus") === "1") open();
})();

// ── Top bar: the "More" menu ──
(() => {
  const box = document.getElementById("nav-more"); if (!box) return;
  const b = box.querySelector("button"), set = (on) => { box.classList.toggle("open", on); b.setAttribute("aria-expanded", String(on)); };
  b.addEventListener("click", () => set(!box.classList.contains("open")));
  document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) set(false); });
  box.addEventListener("keydown", (e) => { if (e.key === "Escape") { set(false); b.focus(); } });
  box.addEventListener("focusout", (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false); });
})();

// ── Designs that never were: filter bars and cards by kind ──
(() => {
  const box = document.getElementById("nb");
  if (!box) return;
  const chips = [...box.querySelectorAll("[data-nb]")], rows = [...box.querySelectorAll("[data-kind]")], count = document.getElementById("nb-count");
  const show = k => {
    chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.nb === k)));
    rows.forEach(r => { r.hidden = k !== "all" && r.dataset.kind !== k; });
    const n = box.querySelectorAll(".nb-list > li:not([hidden])").length;
    count.textContent = `${n} design${n === 1 ? "" : "s"}`;
  };
  chips.forEach(c => c.addEventListener("click", () => show(c.dataset.nb)));
})();
