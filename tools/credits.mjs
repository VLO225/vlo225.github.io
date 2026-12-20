#!/usr/bin/env node
// Print the footer credit line for a list of asset ids.
// Usage: node tools/credits.mjs <id> [id ...]      (no ids: list every registered asset)
import { load, footer } from './lib/credits-store.mjs';

const ids = process.argv.slice(2);
if (!ids.length) {
  const db = await load();
  if (!db.assets.length) console.log('CREDITS.json is empty.');
  for (const a of db.assets) console.log(`${a.id.padEnd(34)} ${a.licence.padEnd(14)} ${a.name}`);
} else {
  console.log(await footer(ids));
}
