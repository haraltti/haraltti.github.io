// Tells Bing and the other IndexNow search engines that pages have changed, so they are crawled
// again soon (ChatGPT and Copilot search on Bing's index). Run after the changes are pushed and
// GitHub Pages has published them:
//
//   node _template/indexnow.mjs              # every page in sitemap.xml
//   node _template/indexnow.mjs <url> ...    # only these pages
//
// The key file 6505ec6d39f6744baa45348875ebf3da.txt at the site root proves that the site is ours; keep it there.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'haraltti.github.io';
const KEY = '6505ec6d39f6744baa45348875ebf3da';

const urls = process.argv.length > 2
  ? process.argv.slice(2)
  : [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
// 200 and 202 mean the list was accepted; 403 means the key file is not (yet) online.
console.log(`IndexNow: ${res.status} ${res.statusText}, ${urls.length} pages`);
if (!res.ok) process.exit(1);
