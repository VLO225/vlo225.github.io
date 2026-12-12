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
    declutter();
    if (!fine && k > 2.5) { fine = true; draw("countries-50m-in.json"); }
    hidePop();
  });
  svg.call(zoom).on("dblclick.zoom", null);
  // Hide labels that would overlap one drawn earlier (satellite and newer entries first)
  const prio = { satellite: 0, interactive: 1, chart: 2, thread: 3, historical: 4 };
  function declutter() {
    const placed = [];
    nodes.sort((a, b) => (prio[a.type] ?? 9) - (prio[b.type] ?? 9)).each(function () {
      const t = this.querySelector(".m-lbl"); t.style.display = "";
      const hits = (r) => placed.some(q => !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom));
      t.setAttribute("x", 8); t.setAttribute("text-anchor", "start");
      let r = t.getBoundingClientRect();
      if (hits(r)) { t.setAttribute("x", -8); t.setAttribute("text-anchor", "end"); r = t.getBoundingClientRect(); }
      if (hits(r)) t.style.display = "none"; else placed.push(r);
    });
  }
  // Start framed on the pins, not the whole world
  const home = (() => {
    if (!pins.length) return d3.zoomIdentity;
    const xy = pins.map(d => proj([d.lon, d.lat]));
    const [x0, x1] = d3.extent(xy, p => p[0]), [y0, y1] = d3.extent(xy, p => p[1]);
    const pad = 140, s = Math.max(1, Math.min(4, Math.min(W / (x1 - x0 + pad * 2), H / (y1 - y0 + pad * 2))));
    return d3.zoomIdentity.translate(W / 2 - s * (x0 + x1) / 2, H / 2 - s * (y0 + y1) / 2).scale(s);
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
