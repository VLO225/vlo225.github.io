// Runs inside headless Chromium (see tools/bake_terrain.mjs): builds the terrain with
// three-map-terrain, waits for every tile and layer, exports a GLB and hands it back.
import { Map, Buildings, Roads, Water, Vegetation, Utils } from 'three-map-terrain';

const P = window.BAKE;
const log = (...a) => console.log('[bake]', ...a);

async function run() {
  const dLat = P.radius / 111.32;
  const dLon = P.radius / (111.32 * Math.cos((P.lat * Math.PI) / 180));
  const a = Utils.position2tile(P.lat + dLat, P.lon - dLon, P.zoom); // north-west corner
  const b = Utils.position2tile(P.lat - dLat, P.lon + dLon, P.zoom); // south-east corner
  const grid = { minX: Math.min(a.x, b.x), minY: Math.min(a.y, b.y), maxX: Math.max(a.x, b.x), maxY: Math.max(a.y, b.y) };
  log(`grid ${grid.maxX - grid.minX + 1}×${grid.maxY - grid.minY + 1} tiles at z${P.zoom}`);

  const map = new Map({
    location: { lat: P.lat, lon: P.lon },
    source: P.imagery === 'none' ? undefined : { api: 'eox' }, // EOX s2cloudless_3857 = the 2016 layer, CC BY 4.0
    options: { zoom: P.zoom, grid, tileSegments: P.segments, exaggeration: 1, imageryZoomOffset: P.imageryOffset }
  });
  const layers = [];
  if (P.buildings) layers.push(map.addLayer(new Buildings({ source: { api: 'openfreemap' } })));
  if (P.roads) layers.push(map.addLayer(new Roads({ source: { api: 'openfreemap' } })));
  if (P.water) layers.push(map.addLayer(new Water({ source: { api: 'openfreemap' } })));
  if (P.trees) layers.push(map.addLayer(new Vegetation({ source: { api: 'openfreemap' }, avoid: layers.slice() })));

  await map.init();
  log('elevation loaded; waiting for imagery and layers');
  await map.whenReady();
  log('everything loaded; exporting');
  const blob = await map.export('glb', { textures: true, lines: false, layers: true });
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  await window.saveGLB(btoa(s), JSON.stringify({ grid, attributions: map.attributions }));
}

run().catch(e => window.bakeFailed(String(e && e.stack || e)));
