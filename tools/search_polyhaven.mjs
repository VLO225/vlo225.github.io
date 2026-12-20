#!/usr/bin/env node
// List Poly Haven textures matching a keyword (name, tags or categories).
// Usage: node tools/search_polyhaven.mjs <keyword> [more keywords...]   (all must match)
import { getJSON } from './lib/net.mjs';

const words = process.argv.slice(2).map(w => w.toLowerCase());
if (!words.length) { console.error('Usage: node tools/search_polyhaven.mjs <keyword> [...]'); process.exit(1); }

const all = await getJSON('https://api.polyhaven.com/assets?t=textures');
const hits = Object.entries(all).filter(([id, a]) => {
  const hay = [id, a.name, ...(a.tags || []), ...(a.categories || [])].join(' ').toLowerCase();
  return words.every(w => hay.includes(w));
});
hits.sort((x, y) => (y[1].download_count || 0) - (x[1].download_count || 0));
for (const [id, a] of hits) {
  const size = a.dimensions ? `${+(a.dimensions[0] / 1000).toFixed(1)}×${+(a.dimensions[1] / 1000).toFixed(1)} m` : '';
  console.log(`${id.padEnd(30)} ${a.name.padEnd(30)} ${size.padEnd(12)} ${(a.categories || []).slice(0, 4).join(', ')}`);
}
console.log(`\n${hits.length} match${hits.length === 1 ? '' : 'es'}. Preview: https://polyhaven.com/a/<id>`);
