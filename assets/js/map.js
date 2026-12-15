// Archive map: self-hosted d3 + Natural Earth, no third-party tiles
(async () => {
  const el = document.getElementById("map"); if (!el || !window.d3) return;
  const pins = JSON.parse(document.getElementById("map-data").textContent);
  const pop = document.getElementById("map-pop");
  const base = document.querySelector('script[src*="map.js"]').src.replace(/assets\/js\/map\.js.*$/, "");
  const W = 1000, H = 520;
  const proj = d3.geoNaturalEarth1().fitExtent([[8, 8], [W - 8, H - 8]], { type: "Sphere" });
  const path = d3.geoPath(proj);
  const svg = d3.select(el).append("svg").attr("viewBox", `0 0 ${W} ${H}`).attr("preserveAspectRatio", "xMidYMid slice").attr("class", "map-svg");
  const g = svg.append("g");
  g.append("path").datum({ type: "Sphere" }).attr("class", "m-sea").attr("d", path);
  g.append("path").datum(d3.geoGraticule10()).attr("class", "m-grat").attr("d", path);
  const land = g.append("g");
  const draw = async (file) => {
    const topo = await (await fetch(base + "assets/lib/" + file)).json();
    const fc = topojson.feature(topo, topo.objects.countries);
    land.selectAll("path").remove();
    land.selectAll("path").data(fc.features).join("path").attr("class", "m-land").attr("d", path);
    land.append("path").datum(topojson.mesh(topo, topo.objects.countries, (a, b) => a !== b)).attr("class", "m-border").attr("d", path);
    if (disp) land.append("path").datum(disp).attr("class", "m-disp").attr("d", path);
  };
  // Disputed areas involving India, outlined dotted (Natural Earth breakaway/disputed areas)
  let disp = null;
  try { const dt = await (await fetch(base + "assets/lib/disputed-in.json")).json(); disp = topojson.mesh(dt, dt.objects.disputed); } catch (e) {}
  await draw("countries-110m-in.json");
  let fine = false;
  // Engagement-range rings for interactives (front matter `rings`), drawn under the pins
  const rg = g.append("g").attr("class", "m-rings");
  // labels alternate between the top and bottom of each pin's rings so close radii don't collide
  const rdat = pins.flatMap(p => (Array.isArray(p.rings) ? p.rings : []).map(r => ({ p, name: r.name, km: +r.km }))
    .filter(r => r.km > 0).sort((a, b) => b.km - a.km).map((r, i) => ({ ...r, s: i % 2 ? -1 : 1 })));
  rg.selectAll("path").data(rdat).join("path").attr("class", r => "m-ring k-" + r.p.type)
    .attr("d", r => path(d3.geoCircle().center([r.p.lon, r.p.lat]).radius(r.km / 111.195).precision(1)()));
  const rl = rg.selectAll("text").data(rdat).join("text").attr("class", "m-rlbl").attr("text-anchor", "middle")
    .text(r => r.name + " · " + r.km + " km");
  const placeRl = () => rl.attr("transform", r => `translate(${proj([r.p.lon, r.p.lat + r.s * r.km / 111.195])}) scale(${1 / k})`)
    .attr("y", r => r.s > 0 ? -3 : 10).style("display", r => (r.km / 111.195) * k * 2.2 > 18 ? "" : "none");
  const rt = document.getElementById("map-rings");
  if (rt) { const set = () => rg.attr("display", rt.checked ? null : "none"); rt.addEventListener("change", set); set(); } else rg.attr("display", "none");
  const pg = g.append("g");
  const nodes = pg.selectAll("g").data(pins).join("g").attr("class", d => "m-pin k-" + d.type)
    .attr("transform", d => `translate(${proj([d.lon, d.lat])})`).attr("tabindex", 0).attr("role", "button")
    .attr("aria-label", d => d.place + ": " + d.title);
  nodes.append("circle").attr("class", "m-halo").attr("r", 9);
  nodes.append("circle").attr("class", "m-dot").attr("r", 4.5);
  nodes.append("text").attr("class", "m-lbl").attr("x", 8).attr("y", 3.5).text(d => d.place);
  let k = 1;
  const hidePop = () => { pop.hidden = true; nodes.classed("on", false); };
  const zoom = d3.zoom().scaleExtent([1, 24]).translateExtent([[0, 0], [W, H]]).on("zoom", (ev) => {
    k = ev.transform.k; g.attr("transform", ev.transform);
    nodes.attr("transform", d => `translate(${proj([d.lon, d.lat])}) scale(${1 / k})`);
    placeRl(); declutter();
    if (!fine && k > 2.5) { fine = true; draw("countries-50m-in.json"); }
    hidePop();
  });
  svg.call(zoom).on("dblclick.zoom", null);
  // Hide labels that would overlap one drawn earlier (satellite and newer entries first)
  const prio = { satellite: 0, interactive: 1, chart: 2, thread: 3, historical: 4 };
  function declutter() {
    const placed = [], box = svg.node().getBoundingClientRect();
    // labels may not cover other pins or run off the map edge
    const dots = []; nodes.each(function () { dots.push([this, this.querySelector(".m-dot").getBoundingClientRect()]); });
    const over = (r, q) => !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom);
    nodes.sort((a, b) => (prio[a.type] ?? 9) - (prio[b.type] ?? 9)).each(function () {
      const t = this.querySelector(".m-lbl"), self = this; t.style.display = "";
      const hits = (r) => r.left < box.left || r.right > box.right || r.top < box.top || r.bottom > box.bottom ||
        placed.some(q => over(r, q)) || dots.some(([n, q]) => n !== self && over(r, q));
      // try right, left, above, below
      let r = null;
      for (const [x, y, a] of [[8, 3.5, "start"], [-8, 3.5, "end"], [0, -9, "middle"], [0, 16, "middle"]]) {
        t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("text-anchor", a);
        r = t.getBoundingClientRect(); if (!hits(r)) break; r = null;
      }
      if (r) placed.push(r); else t.style.display = "none";
    });
  }
  // Start framed on the pins, not the whole world
  const home = (() => {
    if (!pins.length) return d3.zoomIdentity;
    const xy = pins.map(d => proj([d.lon, d.lat]));
    const [x0, x1] = d3.extent(xy, p => p[0]), [y0, y1] = d3.extent(xy, p => p[1]);
    // the svg uses "slice", so only part of the viewBox shows on narrow screens
    const ew = el.clientWidth || W, eh = el.clientHeight || H, f = Math.max(ew / W, eh / H), vw = ew / f, vh = eh / f;
    const pad = 140, s = Math.max(1, Math.min(4, Math.min(vw / (x1 - x0 + pad * 2), vh / (y1 - y0 + pad * 2))));
    // if the pins do not fit, centre on where most of them are
    const cx = (x1 - x0) * s > vw ? d3.median(xy, p => p[0]) : (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return d3.zoomIdentity.translate(W / 2 - s * cx, H / 2 - s * cy).scale(s);
  })();
  svg.call(zoom.transform, home);

  const showPop = (d, node) => {
    nodes.classed("on", x => x === d);
    pop.replaceChildren();
    const a = document.createElement("a"); a.href = d.url; a.className = "mp-card k-" + d.type;
    if (d.img) { const i = document.createElement("img"); i.src = d.img; i.alt = ""; a.append(i); }
    const m = document.createElement("span"); m.className = "mono mp-meta"; m.textContent = d.cat + " · " + d.place;
    const b = document.createElement("b"); b.textContent = d.title;
    const go = document.createElement("span"); go.className = "mp-go mono"; go.textContent = "Open entry →";
    a.append(m, b, go); pop.append(a); pop.hidden = false;
    const r = node.getBoundingClientRect(), mr = el.getBoundingClientRect();
    let x = r.left - mr.left + 14, y = r.top - mr.top - 10;
    if (x + 260 > mr.width) x = Math.max(6, r.left - mr.left - 270);
    pop.style.left = x + "px"; pop.style.top = Math.max(6, Math.min(y, mr.height - pop.offsetHeight - 6)) + "px";
  };
  nodes.on("click", function (ev, d) { ev.stopPropagation(); showPop(d, this); })
    .on("keydown", function (ev, d) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); showPop(d, this); } });
  svg.on("click", hidePop);
  const flyTo = (d) => {
    const [x, y] = proj([d.lon, d.lat]), s = 6;
    svg.transition().duration(700).call(zoom.transform, d3.zoomIdentity.translate(W / 2 - x * s, H / 2 - y * s).scale(s))
      .on("end", () => { const n = nodes.filter(p => p === d).node(); if (n) showPop(d, n); });
  };
  document.getElementById("map-in").onclick = () => svg.transition().call(zoom.scaleBy, 1.6);
  document.getElementById("map-out").onclick = () => svg.transition().call(zoom.scaleBy, 1 / 1.6);
  document.getElementById("map-reset").onclick = () => svg.transition().call(zoom.transform, home);
  document.querySelectorAll(".map-list a").forEach(a => a.addEventListener("click", (e) => {
    const d = pins.find(p => p.slug === a.dataset.slug); if (!d) return;
    e.preventDefault(); history.replaceState(null, "", "#" + d.slug); el.scrollIntoView({ behavior: "smooth", block: "center" }); flyTo(d);
  }));
  const h = decodeURIComponent(location.hash.slice(1)); const hd = pins.find(p => p.slug === h); if (hd) setTimeout(() => flyTo(hd), 300);
})();
