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
    const PAGE = 12;
    let limit = PAGE;
    const params = new URLSearchParams(location.search);
    const st = { type: params.get("type") || "all", tag: params.get("tag") || "", q: params.get("q") || "", sort: params.get("sort") || "new" };
    q.value = st.q; sort.value = st.sort;
    if (params.get("focus") === "1") setTimeout(() => q.focus(), 0);

    // Words found on the cards, for "did you mean" style typo matching
    const vocab = new Set();
    cards.forEach(c => (c.dataset.title + " " + c.dataset.tags.replace(/\|/g, " ") + " " + c.dataset.series).toLowerCase()
      .split(/[^a-z0-9-]+/).forEach(w => { if (w.length > 2) vocab.add(w); }));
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
    const variants = (w) => {
      const out = [w];
      if (w.length < 4) return out;
      const tol = w.length >= 7 ? 2 : 1;
      const found = [];
      vocab.forEach(v => { if (v !== w) { const d = near(w, v); if (d <= tol) found.push([d, v]); } });
      found.sort((a, b) => a[0] - b[0]).forEach(f => out.push(f[1]));
      return out;
    };

    // Pagefind full-text index (built by the publish workflow). Falls back quietly if absent.
    let pf = null, pfTried = false, pfHits = null, pfFor = "";
    const loadPf = async () => {
      if (pfTried) return pf; pfTried = true;
      try { pf = await import("/pagefind/pagefind.js"); await pf.options({ excerptLength: 22 }); } catch { pf = null; }
      return pf;
    };
    async function fullText(text) {
      const p = await loadPf(); if (!p) return;
      // Swap obvious typos for the closest known word before asking the index
      const fixed = text.split(/\s+/).map(w => { const v = variants(w); return v.length > 1 && !vocab.has(w) ? v[1] : w; }).join(" ");
      const r = await p.debouncedSearch(fixed, {}, 150);
      if (r === null || text !== st.q.trim().toLowerCase()) return;
      const hits = new Map();
      for (const res of r.results.slice(0, 60)) {
        const d = await res.data();
        hits.set(d.url.replace(/[?#].*$/, ""), d.excerpt);
      }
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
      const score = (c) => {
        if (!words.length) return 0;
        const t = c.dataset.title.toLowerCase(), g = c.dataset.tags + " " + c.dataset.series.toLowerCase();
        let n = 0;
        words.forEach(vs => { if (vs.some(w => t.includes(w))) n += 6; if (vs.some(w => g.includes(w))) n += 3; });
        const i = rank.indexOf(c.getAttribute("href"));
        if (i >= 0) n += 3 * (1 - i / Math.max(rank.length, 1));
        return n;
      };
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
      let shown = 0;
      sorted.forEach(c => { if (matched.includes(c)) { shown++; c.hidden = !filtered && shown > limit; } });
      if (moreBtn) {
        const left = filtered ? 0 : matched.length - limit;
        moreBtn.hidden = left <= 0;
        moreBtn.textContent = `Show ${Math.min(left, PAGE)} more · ${left} left`;
      }
      if (extra) extra.hidden = filtered;
      nomatch.hidden = matched.length > 0;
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
    let timer; q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { st.q = q.value; apply(); }, 120); });
    q.addEventListener("focus", loadPf, { once: true });
    sort.addEventListener("change", () => { st.sort = sort.value; apply(); });
    apply();
  }

  // ── "/" focuses search on any page; Enter on other pages searches the archive ──
  document.addEventListener("keydown", (e) => {
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if (e.key !== "/" || typing || e.metaKey || e.ctrlKey) return;
    const box = document.getElementById("q");
    e.preventDefault();
    if (box) { box.focus(); box.scrollIntoView({ block: "center" }); }
    else location.href = "/?focus=1";
  });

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
    const show = (i) => {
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
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); show(at - 1); } if (e.key === "ArrowRight") { e.preventDefault(); show(at + 1); } });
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
  const show = (btn, focus) => {
    tabs.forEach((t) => {
      const on = t === btn;
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById("year-" + t.dataset.y).hidden = !on;
    });
    btn.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (focus) btn.focus();
    history.replaceState(null, "", "#y" + btn.dataset.y);
    const k = tabs.indexOf(btn);
    if (prev) prev.disabled = k === 0;
    if (next) next.disabled = k === tabs.length - 1;
  };
  const prev = document.querySelector(".ystep.prev"), next = document.querySelector(".ystep.next");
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
  const firstPast = tabs.find((t) => !t.classList.contains("future"));
  show(fromHash || firstPast || tabs[0]);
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
      if (light / edge > 0.6) img.classList.add("fit");
    } catch (e) { /* cross-origin or not decoded: leave as is */ }
  };
  document.querySelectorAll("img.thumb").forEach((img) => {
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
