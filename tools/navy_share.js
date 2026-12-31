/* Share links for the navy pages: /ship/<name>/ opens one ship and has its own preview banner. "play" starts a scene. @VLO225
   Source: tools/navy_share.js, copied by tools/fix_*_navy.py. Banners and pages: tools/ship_banners.mjs */
(() => {
  "use strict";
  const X = window.FRX, slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const IT = /italian/.test(location.pathname), NO = IT ? ["horizon_fr", "aquitaine", "vespucci_sails", "ags"] : [];
  // scenes with a banner of their own: ship, button, short address
  const SC = IT ? { ppa_full: { "incoming-ballistic-missile": "ballistic-missile" }, cavour: { "f-35b-strike": "f-35b-strike" }, trieste: { "launch-an-f-35b": "f-35b-launch" } } : { cdg: { "launch-a-rafale": "rafale-launch" }, triomphant: { "launch-an-m51": "m51-launch" } };
  let last = null;
  const $ = (s) => document.querySelector(s), st = () => window.fr?.st, btns = () => [...document.querySelectorAll("#body .acts:not(.tg) button:not(.go)")].filter((b) => !b.closest(".shr"));
  const live = () => last && st()?.id === last.id && (window.FRW?.on || fr.op?.()) ? last.play : null;
  addEventListener("click", (e) => { const b = e.target.closest?.("#body .acts:not(.tg) button"); if (b && !b.closest(".shr") && !b.classList.contains("go") && st()?.view === "ship") last = { id: st().id, play: slug(b.textContent) }; }, true);
  const page = (id, play) => `${location.origin}/ship/${slug(fr.data[id].n)}/${play && SC[id]?.[play] ? SC[id][play] + "/" : play ? "#play=" + play : ""}`;
  async function put(url, t) { try { await navigator.clipboard.writeText(url); fr.toast(t); } catch { prompt("Copy this link", url); } }
  // the button at the top keeps the exact view, but now with the banner of the ship
  const old = X.copy;
  X.copy = () => {
    const D = st(); if (D?.view !== "ship" || NO.includes(D.id) || X.on) return old();
    const p = live(); if (p) return put(page(D.id, p), "Link to this scene copied");
    let h = location.hash.replace(/^#ship=[^&]*/, "").replace(/&(time|sea|at|play)=[^&]*/g, ""); if (D.time !== "day") h += "&time=" + D.time; if (D.sea !== "moderate") h += "&sea=" + D.sea;
    if (!D.mode) h += "&at=" + [...fr.cam.position.toArray(), ...fr.ctl.target.toArray()].map((v) => v.toFixed(1)).join(",");
    put(page(D.id) + (h ? "#" + h.slice(1) : ""), "Link to this view copied");
  };
  $("#lnk").onclick = () => X.copy();
  const box = (s, d) => {
    if (st()?.view !== "ship" || NO.includes(d.id)) return null;
    const p = live(), E = (t, o, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; }, f = page(d.id, p).split("#")[0];
    return E("div", { className: "fx shr" }, E("h3", { textContent: p ? "Share this scene" : "Share this ship" }), E("p", { textContent: "The link opens straight here and shows a banner when you post it." }),
      E("div", { className: "acts" }, fr.dt("Copy share link", () => put(page(d.id, live()), live() ? "Link to this scene copied" : "Link to this ship copied")),
        fr.dt("Save banner", () => { const a = E("a", { href: f + "banner.jpg", download: slug(d.n) + (p ? "-" + p : "") + ".jpg" }); document.body.append(a); a.click(); a.remove(); })));
  };
  X.parts.push({ order: 99, panel: (s, d) => (window.FRW?.on ? null : box(s, d)) });
  // while a weapon scene runs the page hides the other boxes, so the share box moves up under the scene buttons
  const W = window.FRW, wp = W?.panel; if (wp) W.panel = (s, d) => { const e = wp(s, d); if (e && W.on) { const b = box(s, d); if (b) e.querySelector(".acts.tg")?.after(b); } return e; };
  // #ship=...&play=... starts the scene once the ship is there
  async function start(hash) {
    const q = new URLSearchParams(hash.slice(1)), id = q.get("ship"), play = q.get("play"), t0 = performance.now(); let seen = null; if (!id || !play) return;
    for (;;) {
      if (performance.now() - t0 > 90000) return;
      if (window.fr?.ready && $("#wait").hidden && st().view === "ship" && st().id === id) { const b = btns().find((b) => slug(b.textContent) === play); seen ??= performance.now(); if (b && !b.disabled) { b.click(); return; } if (!b && performance.now() - seen > 15000) return; }
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  start(window.HASH0 || location.hash); addEventListener("hashchange", () => start(location.hash));
})();
