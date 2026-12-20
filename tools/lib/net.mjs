// Network helpers for the asset tools.
// Node's built-in fetch ignores HTTPS_PROXY, so route it through undici's EnvHttpProxyAgent
// when a proxy is set. Every request carries a descriptive User-Agent.
import { setGlobalDispatcher, EnvHttpProxyAgent } from 'undici';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

if (process.env.HTTPS_PROXY || process.env.https_proxy) setGlobalDispatcher(new EnvHttpProxyAgent());

export const USER_AGENT = 'vlo225-site-asset-fetcher/1.0 (+https://vlo225.github.io)';

export async function get(url, { tries = 3 } = {}) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (r.status === 429 || r.status >= 500) throw new Error(`HTTP ${r.status} for ${url}`);
      if (!r.ok) { const e = new Error(`HTTP ${r.status} for ${url}`); e.fatal = true; throw e; }
      return r;
    } catch (e) {
      last = e;
      if (e.fatal) break;
      await new Promise(res => setTimeout(res, 1000 * 2 ** i));
    }
  }
  throw last;
}

export const getJSON = async url => (await get(url)).json();

export async function download(url, file) {
  const buf = Buffer.from(await (await get(url)).arrayBuffer());
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, buf);
  return buf.length;
}

export const kb = n => (n / 1024).toFixed(0) + ' KB';
export const mb = n => (n / 1048576).toFixed(2) + ' MB';
