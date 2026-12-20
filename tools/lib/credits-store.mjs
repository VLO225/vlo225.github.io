// Read and write assets/vendor/CREDITS.json.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const VENDOR = join(ROOT, 'assets', 'vendor');
const FILE = join(VENDOR, 'CREDITS.json');

export async function load() {
  return JSON.parse(await readFile(FILE, 'utf8'));
}

// Add or replace the entry with the same id. `files` are stored relative to assets/vendor.
export async function upsert(entry) {
  const db = await load();
  const required = ['id', 'name', 'source', 'author', 'licence', 'url', 'files', 'credit'];
  for (const k of required) if (!entry[k]) throw new Error(`CREDITS entry is missing "${k}"`);
  entry.downloaded = entry.downloaded || new Date().toISOString().slice(0, 10);
  entry.files = entry.files.map(f => (f.startsWith(VENDOR) ? relative(VENDOR, f) : f));
  db.assets = db.assets.filter(a => a.id !== entry.id).concat(entry).sort((a, b) => a.id.localeCompare(b.id));
  await writeFile(FILE, JSON.stringify(db, null, 2) + '\n');
  return entry;
}

// One footer line for a list of ids. Each entry's `credit` may hold several notices joined
// by " · " (e.g. imagery + OSM); every notice appears once, in first-seen order.
export async function footer(ids) {
  const db = await load();
  const byId = new Map(db.assets.map(a => [a.id, a]));
  const missing = ids.filter(id => !byId.has(id));
  if (missing.length) throw new Error(`No CREDITS.json entry for: ${missing.join(', ')}`);
  const parts = [];
  for (const id of ids) for (const p of byId.get(id).credit.split(' · ')) if (!parts.includes(p)) parts.push(p);
  return parts.join(' · ');
}
