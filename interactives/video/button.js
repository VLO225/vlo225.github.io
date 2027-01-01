/* "Make a video" on the 3D pages: opens the same page with the simple recorder (?video=1&easy=1). @VLO225 */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), F = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop() || "", NAVY = /-navy$/.test(F), small = matchMedia("(max-width:820px)");
  // where the button goes: beside the picture or hide button, and on phones over the 3D picture
  const AT = ["#png", "#clean", "#hide"], head = F === "us-army-air-defence" || F === "us-long-range-strike" || /^(china|india)-/.test(F) ? "#hide" : F === "asalm" ? "#snd" : null;
  const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  let scene = null; if (NAVY) addEventListener("click", (e) => { const b = e.target.closest?.("#body .acts:not(.tg) button"); if (b && !b.closest(".shr,.fx")) scene = { id: window.fr?.st.id, k: slug(b.textContent) }; }, true);
  function address() {
    const q = new URLSearchParams(location.search); q.set("video", "1"); q.set("easy", "1"); let h = location.hash;
    if (NAVY && window.fr?.st.id) { const s = fr.st, p = new URLSearchParams({ ship: s.id }); if (s.hull && fr.HK?.[s.hull]?.no && window.FRN?.has(s.id)) p.set("hull", fr.HK[s.hull].no); if (s.time !== "day") p.set("time", s.time); if (s.sea !== "moderate") p.set("sea", s.sea); h = "#" + p; if (window.FRW?.on && scene?.id === s.id) q.set("fire", scene.k); }
    return location.pathname + "?" + q + h;
  }
  function go() {
    const a = document.createElement("a"), t = document.createElement("span"); a.id = "mkv"; a.target = "_top"; t.textContent = "Make a video"; a.title = "Record a clip of this 3D view"; a.href = address(); a.append(t);
    for (const e of ["pointerenter", "focus", "pointerdown", "click"]) a.addEventListener(e, () => (a.href = address()));
    const css = document.createElement("style");
    css.textContent = `#mkv{display:inline-flex;align-items:center;gap:7px;text-decoration:none;cursor:pointer;white-space:nowrap;pointer-events:auto;box-sizing:border-box}#mkv:before{content:"";width:9px;height:9px;border-radius:50%;background:#ff5a4f;flex:none}#mkv:focus-visible{outline:2px solid #8fd0ff;outline-offset:2px}#mkv[hidden]{display:none}
#mkv.flo{position:fixed;right:10px;z-index:8;min-height:40px;padding:8px 14px;border-radius:20px;background:rgba(10,20,34,.86);border:1px solid rgba(255,255,255,.28);color:#fff;font:600 14px/1.2 Inter,Barlow,system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.35)}`;
    document.head.append(css);
    const near = () => (head && $(head)) || AT.map($).find(Boolean), seen = (e) => { if (!e || !e.getClientRects().length) return false; for (let n = e; n; n = n.parentElement) { const c = getComputedStyle(n); if (c.visibility === "hidden" || +c.opacity < 0.05) return false; } return true; };
    let was = "";
    const put = () => {
      const n = near(); if (!n) return; const how = small.matches ? "flo" : "in";
      if (how !== was) {
        was = how; if (how === "flo") { a.className = "flo"; a.removeAttribute("style"); document.body.append(a); }
        else { a.className = n.className || ""; a.removeAttribute("style"); a.hidden = false; const intro = $("#clean") && $("h1")?.closest("#panel,aside,section,.panel")?.querySelector("p"); intro ? (intro.after(a)) : n.id === "png" ? n.after(a) : n.before(a); const c = getComputedStyle(n); for (const k of ["font", "padding", "color", "backgroundColor", "borderRadius", "borderTop", "borderRight", "borderBottom", "borderLeft", "minHeight", "letterSpacing", "textTransform", "margin", "flex", "boxShadow", "pointerEvents"]) a.style[k] = c[k]; if (intro) a.style.margin = "4px 0 10px"; if (a.parentElement.matches("header,body") && c.position !== "static") was = "flo2"; }
        if (was === "flo2") { a.className = "flo"; a.removeAttribute("style"); document.body.append(a); }
      }
      if (was === "in") return;
      const title = NAVY ? $("#back") : $("#dock") || $("h1"); a.hidden = !seen(title) || (NAVY && fr?.st.view !== "ship") || seen($("#load,#loading"));
      const d = $("#dock"); if (n.id === "snd") a.style.top = $("#stage").getBoundingClientRect().top + (seen($("#recentre")) ? 68 : 12) + "px"; else if (d && seen(d)) a.style.top = Math.max(60, d.getBoundingClientRect().top - 50) + "px"; else { const b = n.id === "hide" ? n.getBoundingClientRect() : ($("#menu") || $("h1")).getBoundingClientRect(); a.style.top = b.bottom + (n.id === "hide" ? 10 : 24) + "px"; if (was === "flo2") a.style.right = innerWidth - b.right + "px"; }
    };
    put(); setInterval(put, 400); addEventListener("resize", put); document.addEventListener("click", () => setTimeout(put, 30));
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", go) : go();
})();
