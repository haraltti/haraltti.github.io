// Writes sitemap.xml and robots.txt for the whole site: the front page, every app's pages in every
// language (from _apps/*/app.json), the web game and its language pages, and the pages of other
// repositories that live under this address. Run after the build:
//
//   node _template/sitemap.mjs

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://haraltti.github.io';
const PAGES = ['', 'privacy/', 'support/'];

const urls = [`${SITE}/`, `${SITE}/fi/`, `${SITE}/fr/`, `${SITE}/es-MX/`, `${SITE}/ja/`, `${SITE}/pumpsniper/`, `${SITE}/pumpsniper/fi/`, `${SITE}/pumpsniper-privacy/`, `${SITE}/pumpsniper-support/`, `${SITE}/pumpsniper-privacy/fi/`, `${SITE}/pumpsniper-support/fi/`, `${SITE}/pumpsniper/ja/`, `${SITE}/pumpsniper-privacy/ja/`, `${SITE}/pumpsniper-support/ja/`, `${SITE}/pumpsniper/fr/`, `${SITE}/pumpsniper-privacy/fr/`, `${SITE}/pumpsniper-support/fr/`];

for (const slug of fs.readdirSync(path.join(root, '_apps'))) {
  const app = JSON.parse(fs.readFileSync(path.join(root, '_apps', slug, 'app.json'), 'utf8'));
  for (const code of app.languages) {
    const base = code === app.defaultLanguage ? `${SITE}/${slug}/` : `${SITE}/${slug}/${code}/`;
    for (const p of PAGES) urls.push(base + p);
    // The optional guides (rules, scoring, FAQ, tips), where the app has them
    for (const guide of ['rules', 'score-keeper', 'scoring', 'faq', 'tips', 'app']) {
      if (fs.existsSync(path.join(root, base.slice(SITE.length + 1), guide, 'index.html'))) urls.push(base + guide + '/');
    }
  }
}

// The web games: their own page, the language pages that shared results link to, and Cornhole's
// score counter, which is a page of its own.
for (const slug of ['molkkygame', 'cornhole']) {
  const play = path.join(root, slug, 'play');
  if (!fs.existsSync(path.join(play, 'index.html'))) continue;
  urls.push(`${SITE}/${slug}/play/`);
  if (fs.existsSync(path.join(play, 'counter.html'))) urls.push(`${SITE}/${slug}/play/counter`);
  for (const e of fs.readdirSync(play, { withFileTypes: true })) {
    if (e.isDirectory() && fs.existsSync(path.join(play, e.name, 'index.html')) && !e.name.startsWith('_') && e.name !== 'assets') {
      urls.push(`${SITE}/${slug}/play/${e.name}/`);
    }
  }
}

// <lastmod>: the day the page's file last changed in git; today for a file with uncommitted changes.
const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
const changed = {};
let day = '';
for (const line of git('log', '--format=@%cs', '--name-only').split('\n')) {
  if (line.startsWith('@')) day = line.slice(1);
  else if (line && !changed[line]) changed[line] = day;
}
const today = new Date().toISOString().slice(0, 10);
for (const line of git('status', '--porcelain', '-uall').split('\n')) if (line) changed[line.slice(3).replace(/^"|"$/g, '')] = today;
const lastmod = {};
for (const u of urls) {
  const rel = u.slice(SITE.length + 1);
  lastmod[u] = changed[rel === '' || rel.endsWith('/') ? `${rel}index.html` : `${rel}.html`];
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(root, 'sitemap.xml'), xml);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} pages`);
