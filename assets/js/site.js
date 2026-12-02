(() => {
  // ── Archive index: search, type chips, tags, sort ──
  const grid = document.getElementById("grid");
  if (grid) {
    const cards = [...grid.querySelectorAll(".card")];
    const q = document.getElementById("q");
    const sort = document.getElementById("sort");
    const status = document.getElementById("status");
    const nomatch = document.getElementById("nomatch");
    const params = new URLSearchParams(location.search);
    const st = { type: params.get("type") || "all", tag: params.get("tag") || "", q: params.get("q") || "", sort: params.get("sort") || "new" };
    q.value = st.q; sort.value = st.sort;

    function syncUrl() {
      const p = new URLSearchParams();
      if (st.type !== "all") p.set("type", st.type);
      if (st.tag) p.set("tag", st.tag);
      if (st.q.trim()) p.set("q", st.q.trim());
      if (st.sort !== "new") p.set("sort", st.sort);
      const s = p.toString();
      history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
    }

    function apply() {
      document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.type === st.type)));
      document.querySelectorAll(".tagline .tag[data-tag]").forEach(t => t.setAttribute("aria-pressed", String(t.dataset.tag === st.tag)));
      const hiddenActive = document.querySelector(".tagline .tag.more[aria-pressed='true']");
      if (hiddenActive) document.getElementById("tagline").classList.add("open");
      const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach(c => {
        const ok = (st.type === "all" || c.dataset.type === st.type)
          && (!st.tag || c.dataset.tags.includes("|" + st.tag + "|"))
          && words.every(w => c.dataset.search.includes(w));
        c.hidden = !ok; if (ok) shown++;
      });
      const sorted = [...cards].sort((a, b) => {
        if (st.sort === "title") return a.dataset.title.localeCompare(b.dataset.title);
        if (st.sort === "era") return (parseInt(a.dataset.year) || 1e9) - (parseInt(b.dataset.year) || 1e9);
        const pin = (+b.dataset.pinned) - (+a.dataset.pinned);
        if (pin) return pin;
        const d = a.dataset.date.localeCompare(b.dataset.date);
        return st.sort === "old" ? d : -d;
      });
      sorted.forEach(c => grid.appendChild(c));
      nomatch.hidden = shown > 0;
      const filtered = st.type !== "all" || st.tag || words.length;
      status.textContent = filtered ? `${shown} of ${cards.length} entries${st.tag ? " tagged #" + st.tag : ""}` : "";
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
    let timer; q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { st.q = q.value; apply(); }, 120); });
    sort.addEventListener("change", () => { st.sort = sort.value; apply(); });
    document.addEventListener("keydown", (e) => { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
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
        g.className = "imggrid n" + run.length + (run.length % 2 ? " odd" : "");
        run[0].before(g); run.forEach((p) => { g.appendChild(p.firstElementChild); p.remove(); });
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
