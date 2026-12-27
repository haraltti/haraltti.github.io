// Builds the static pages of every app in _apps/ (home, privacy, support in every language).
// No dependencies: `node _template/build.mjs [slug]`. The output (e.g. molkky/) is committed,
// because GitHub Pages serves the repository as it is.
//
// To add a new app: copy _apps/molkky to _apps/<slug>, edit app.json, mascot.svg and the
// content/<language>.json files, add an icon.png to <slug>/, and run this script.
// The shared look is in assets/apppages/apppages.css; a few colours can be set per app in app.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://haraltti.github.io';
const PAGES = [
  { id: 'home', path: '' },
  { id: 'privacy', path: 'privacy/' },
  { id: 'support', path: 'support/' },
  // Optional guides: built only for an app whose every content file has that key (and its
  // "ui.nav…" label). Guides without nav: true are linked from the footer and from other pages.
  { id: 'rules', path: 'rules/', optional: true, nav: true },
  { id: 'score-keeper', path: 'score-keeper/', optional: true, nav: true },
  { id: 'scoring', path: 'scoring/', optional: true },
  { id: 'faq', path: 'faq/', optional: true },
  { id: 'tips', path: 'tips/', optional: true },
  { id: 'app', path: 'app/', optional: true },
];
const PAGE_IDS = PAGES.map((p) => p.id).join('|');

/** The pages an app has: an optional page only when all its languages have one. */
const pagesFor = (langs) => PAGES.filter((p) => !p.optional || Object.values(langs).every((l) => l[p.id]));
const navLabel = (ui, id) =>
  ({ home: ui.navHome, privacy: ui.navPrivacy, support: ui.navSupport, rules: ui.navRules, 'score-keeper': ui.navScoreKeeper, scoring: ui.navScoring, faq: ui.navFaq, tips: ui.navTips, app: ui.navApp })[id];
/** The pages in the header: the fixed ones and the guides marked nav: true. */
const inNav = (p) => !p.optional || p.nav;

const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

// ---- text helpers ----

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Small markup for the content files: [text](url), [text](page:id), **bold**, {email}, {app}. Everything else is escaped. */
function inline(text, ctx) {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label, url) =>
    `<a href="${url}" rel="noopener">${label}</a>`,
  );
  // [text](page:privacy) links to another page of the same app, in the same language
  out = out.replace(new RegExp(`\\[([^\\]]+)\\]\\(page:(${PAGE_IDS})\\)`, 'g'), (_, label, id) =>
    `<a href="${pageUrl(ctx.app, ctx.code, PAGES.find((p) => p.id === id))}">${label}</a>`,
  );
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\{email\}/g, `<a href="mailto:${ctx.app.contactEmail}">${ctx.app.contactEmail}</a>`);
  out = out.replace(/\{app\}/g, escapeHtml(appName(ctx)));
  return out;
}

const numbered = (list, ctx) =>
  list && list.length ? `<ol>\n        ${list.map((li) => `<li>${inline(li, ctx)}</li>`).join('\n        ')}\n      </ol>` : '';
const paragraphs = (list = [], ctx) => list.map((p) => `<p>${inline(p, ctx)}</p>`).join('\n      ');
const bullets = (list, ctx) =>
  list && list.length ? `<ul>\n        ${list.map((li) => `<li>${inline(li, ctx)}</li>`).join('\n        ')}\n      </ul>` : '';

// ---- URLs ----

/** The page path for a language: English (the default) at the app root, others in a folder. */
function pageUrl(app, code, page) {
  const base = code === app.defaultLanguage ? `/${app.slug}/` : `/${app.slug}/${code}/`;
  return base + page.path;
}

/** The app's name in the page's language: the content file's "appName", or the name in app.json. */
function appName(ctx) {
  return ctx.lang.appName ?? ctx.app.name;
}

/** Sister apps listed on the home page (content "home.related"), linked in the same language. */
function relatedSection(ctx) {
  const related = ctx.lang.home.related;
  if (!related) return '';
  const items = related.items.map((item) => {
    const other = JSON.parse(fs.readFileSync(path.join(root, '_apps', item.slug, 'app.json'), 'utf8'));
    const code = other.languages.includes(ctx.code) ? ctx.code : other.defaultLanguage;
    return `<li><h3><a href="${pageUrl(other, code, PAGES[0])}">${escapeHtml(item.name)}</a></h3><p>${inline(item.text, ctx)}</p></li>`;
  });
  return `
      <section aria-labelledby="related">
        <h2 id="related">${escapeHtml(related.title)}</h2>
        <ul class="features">
          ${items.join('\n          ')}
        </ul>
      </section>`;
}

// ---- page pieces ----

/** The picture of a shared link: app.json "ogImage" ({lang}, or {-lang} that is empty for English), or the icon. */
function ogImage(app, code) {
  const file = (app.ogImage ?? app.icon)
    .replace('{lang}', code)
    .replace('{-lang}', code === app.defaultLanguage ? '' : `-${code}`);
  return `${SITE}/${app.slug}/${file}`;
}

/** Pictures of the app in a row that scrolls sideways (content "home.shots": their alt texts). */
const shotUrl = (ctx, n) => `/${ctx.app.slug}/shots/${ctx.code}-${n}.webp`;
function shotsSection(ctx) {
  const h = ctx.lang.home;
  if (!h.shots) return '';
  const items = h.shots.map(
    (alt, i) => `<li><img src="${shotUrl(ctx, i + 1)}" alt="${escapeHtml(alt)}" width="480" height="960"></li>`,
  );
  return `
      <section aria-label="${escapeHtml(h.shotsTitle)}">
        <ul class="shots" tabindex="0">
          ${items.join('\n          ')}
        </ul>
      </section>`;
}

function head(ctx, page, meta) {
  const { app, lang, code } = ctx;
  const canonical = SITE + pageUrl(app, code, page);
  const alternates = app.languages
    .map((c) => `<link rel="alternate" hreflang="${ctx.langs[c].htmlLang}" href="${SITE + pageUrl(app, c, page)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE + pageUrl(app, app.defaultLanguage, page)}">`)
    .join('\n  ');
  const t = app.theme ?? {};
  const vars = [
    ['--primary', t.primary], ['--soft', t.soft], ['--nalle-shirt', t.primary],
  ].filter(([, v]) => v);
  const varsDark = [
    ['--primary', t.primaryDark], ['--soft', t.softDark], ['--nalle-shirt', t.primaryDark],
  ].filter(([, v]) => v);
  const style = vars.length
    ? `<style>:root{${vars.map(([k, v]) => `${k}:${v}`).join(';')}}` +
      (varsDark.length ? `@media (prefers-color-scheme:dark){:root{${varsDark.map(([k, v]) => `${k}:${v}`).join(';')}}}` : '') +
      '</style>'
    : '';
  const image = ogImage(app, code);
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(meta.title)}</title>
  <meta name="description" content="${escapeHtml(meta.description)}">
  <link rel="canonical" href="${canonical}">
  ${alternates}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escapeHtml(appName(ctx))}">
  <meta property="og:title" content="${escapeHtml(meta.title)}">
  <meta property="og:description" content="${escapeHtml(meta.description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="${app.ogImage ? 'summary_large_image' : 'summary'}">
  <meta name="theme-color" content="${app.theme?.primary ?? '#1F4E79'}">
  <link rel="icon" type="image/png" href="/${app.slug}/${app.icon}">
  <link rel="apple-touch-icon" href="/${app.slug}/${app.appleIcon}">
  <link rel="preload" href="/assets/apppages/fonts/Barlow_500Medium.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="/assets/apppages/apppages.css">
  ${style}
  <script src="/assets/apppages/lang.js"></script>`;
}

/** The Haraltti Apps front page in the page's language (hub.mjs writes it in these languages). */
const HUB_LANGUAGES = ['fi', 'fr', 'es-MX', 'ja'];
const hubUrl = (code) => (HUB_LANGUAGES.includes(code) ? `/${code}/` : '/');
const GRID_SVG =
  '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg>';

function header(ctx, page) {
  const { app, lang, code, langs } = ctx;
  const ui = lang.ui;
  const switcher = app.languages
    .map((c) => {
      const current = c === code ? ' aria-current="true"' : '';
      return `<a href="${pageUrl(app, c, page)}" hreflang="${langs[c].htmlLang}" lang="${langs[c].htmlLang}" data-set-lang="${c}"${current}>${escapeHtml(langs[c].label)}</a>`;
    })
    .join('\n        ');
  const nav = pagesFor(langs).filter(inNav).map((p) => {
    const label = navLabel(ui, p.id);
    const current = p.id === page.id ? ' aria-current="page"' : '';
    return `<a href="${pageUrl(app, code, p)}"${current}>${escapeHtml(label)}</a>`;
  }).join('\n        ');
  return `<header class="site-header">
    <div class="wrap">
      <a class="brand" href="${pageUrl(app, code, PAGES[0])}"><img src="/${app.slug}/${app.icon}" alt="" width="44" height="44"><span>${escapeHtml(appName(ctx))}</span></a>
      <nav class="lang" aria-label="${escapeHtml(ui.languageLabel)}">
        ${switcher}
      </nav>
    </div>
    <div class="wrap">
      <nav class="nav" aria-label="${escapeHtml(appName(ctx))}">
        ${nav}
      </nav>
      <a class="hub-link" href="${hubUrl(code)}">${GRID_SVG}Haraltti Apps</a>
    </div>
  </header>`;
}

function footer(ctx) {
  const { app, lang, code, langs } = ctx;
  const ui = lang.ui;
  const links = pagesFor(langs).map((p) => {
    const label = navLabel(ui, p.id);
    return `<a href="${pageUrl(app, code, p)}">${escapeHtml(label)}</a>`;
  }).join('\n      ');
  return `<footer class="site-footer">
    <div class="wrap">
      <nav aria-label="${escapeHtml(ui.footerNav)}">
      ${links}
      </nav>
      <p>${escapeHtml(ui.contact)}${lang.htmlLang.startsWith('fr') ? ' ' : ''}: <a href="mailto:${app.contactEmail}">${app.contactEmail}</a></p>
      <p>© ${app.copyrightYear} <a href="${hubUrl(code)}">Haraltti Apps</a></p>
      ${app.trademarkNote ? `<p class="trademark">${escapeHtml(app.trademarkNote)}</p>` : ''}
    </div>
  </footer>`;
}

function badge(kind, ui, svg) {
  const name = kind === 'apple' ? ui.appStore : ui.googlePlay;
  const small = kind === 'apple' ? ui.downloadOn : ui.getItOn;
  return `<span class="badge" role="img" aria-label="${escapeHtml(name)} – ${escapeHtml(ui.comingSoon)}">
          ${svg.trim()}
          <span><span class="small">${escapeHtml(small)}</span><span class="big">${escapeHtml(name)}</span></span>
          <span class="soon">${escapeHtml(ui.comingSoon)}</span>
        </span>`;
}

/** A store badge for an app that is in that store: the same look, as a link, without "coming soon". */
function storeLink(kind, ui, svg, href) {
  const name = kind === 'apple' ? ui.appStore : ui.googlePlay;
  const small = kind === 'apple' ? ui.downloadOn : ui.getItOn;
  return `<a class="badge live" href="${href}">
          ${svg.trim()}
          <span><span class="small">${escapeHtml(small)}</span><span class="big">${escapeHtml(name)}</span></span>
        </a>`;
}

function homeMain(ctx) {
  const { app, lang, mascot } = ctx;
  const h = lang.home;
  const apple = fs.readFileSync(path.join(root, '_template', 'badge-apple.svg'), 'utf8');
  const google = fs.readFileSync(path.join(root, '_template', 'badge-google.svg'), 'utf8');
  const stores = [];
  stores.push(app.stores?.ios ? storeLink('apple', lang.ui, apple, app.stores.ios) : badge('apple', lang.ui, apple));
  // `"android": false` leaves the Google Play badge out (an app that is only coming to the App Store).
  if (app.stores?.android !== false) {
    stores.push(app.stores?.android ? storeLink('google', lang.ui, google, app.stores.android) : badge('google', lang.ui, google));
  }
  return `<div class="wrap">
      <section class="hero">
        <div>
          <h1>${escapeHtml(h.heading)}</h1>
          <p class="tagline">${inline(h.tagline, ctx)}</p>
          ${h.lead ? `<p>${inline(h.lead, ctx)}</p>` : ''}
          <div class="badges">
        ${h.play ? `<a class="badge live play" href="${h.play.url}"><span class="big">${escapeHtml(h.play.text)}</span></a>` : ''}
        ${stores.join('\n        ')}
          </div>
          <p class="stores-note">${inline(h.storesNote, ctx)}</p>
        </div>
        <div class="mascot">${mascot}</div>
      </section>${shotsSection(ctx)}
      <section class="about" aria-labelledby="about">
        <h2 id="about">${escapeHtml(h.aboutTitle)}</h2>
        ${paragraphs(h.intro, ctx)}
      </section>
      <section aria-labelledby="features">
        <h2 id="features">${escapeHtml(h.featuresTitle)}</h2>
        <ul class="features">
          ${h.features.map((f) => `<li><h3>${escapeHtml(f.title)}</h3><p>${inline(f.text, ctx)}</p></li>`).join('\n          ')}
        </ul>
      </section>${relatedSection(ctx)}
    </div>`;
}

function docMain(ctx, page) {
  const { lang } = ctx;
  const d = lang[page.id];
  const ui = lang.ui;
  const colon = lang.htmlLang.startsWith('fr') ? ' :' : ':';
  const meta = page.id === 'privacy' ? `<p class="meta">${escapeHtml(ui.updated)}${colon} ${escapeHtml(ui.updatedDate)}</p>` : '';
  let body = '';
  if (d.sections) {
    body = d.sections
      .map((s) => `<section>
      <h2>${escapeHtml(s.h)}</h2>
      ${paragraphs(s.p, ctx)}
      ${s.formation ? formation(s.formation) : ''}
      ${bullets(s.ul, ctx)}
      ${numbered(s.ol, ctx)}
      ${s.after ? paragraphs(s.after, ctx) : ''}
    </section>`)
      .join('\n    ');
  } else {
    body = `<section class="faq">
      ${d.faq
        .map((f) => `<details>
        <summary>${escapeHtml(f.q)}</summary>
        <div class="answer">
          ${paragraphs(f.a, ctx)}
          ${bullets(f.ul, ctx)}
        </div>
      </details>`)
        .join('\n      ')}
    </section>${d.contactTitle ? `
    <section>
      <h2>${escapeHtml(d.contactTitle)}</h2>
      ${paragraphs(d.contactText, ctx)}
    </section>` : ''}`;
  }
  return `<div class="wrap doc">
      <h1>${escapeHtml(d.heading)}</h1>
      ${meta}
      ${paragraphs(d.intro, ctx)}${d.cta ? `
      <p class="badges"><a class="badge live" href="${d.cta.url}"><span class="big">${escapeHtml(d.cta.text)}</span></a></p>` : ''}
      ${body}
      ${d.outro ? `<section>${paragraphs(d.outro, ctx)}</section>` : ''}
    </div>`;
}

/** The starting formation of the 12 pins, seen from the throwing line (front row at the bottom). */
function formation(alt) {
  const rows = [[7, 9, 8], [5, 11, 12, 6], [3, 10, 4], [1, 2]];
  const r = 22, gap = 50;
  const pins = rows.flatMap((row, i) => row.map((n, j) => {
    const x = 130 + (j - (row.length - 1) / 2) * gap, y = 34 + i * 44;
    return `<circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + 7}">${n}</text>`;
  }));
  return `<figure class="formation"><svg viewBox="0 0 260 200" role="img" aria-label="${escapeHtml(alt)}">${pins.join('')}</svg></figure>`;
}

// ---- structured data (schema.org JSON-LD) ----

/** The content markup as plain text, for structured data. */
function plain(text, ctx) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\{email\}/g, ctx.app.contactEmail)
    .replace(/\{app\}/g, appName(ctx));
}

const PUBLISHER = { '@type': 'Organization', name: 'Haraltti Apps', url: `${SITE}/` };

/** What the page is, for search engines and AI assistants: the app on the home page, questions and
    answers on the support and FAQ pages, an article on the guides. */
function structuredData(ctx, page, meta) {
  const { app, lang, code } = ctx;
  const url = SITE + pageUrl(app, code, page);
  const d = lang[page.id];
  let data;
  if (page.id === 'home') {
    const stores = Object.values(app.stores ?? {}).filter(Boolean);
    data = {
      '@type': 'MobileApplication',
      // The full store name where the content has one ("Fifty – Mölkky Score Keeper")
      name: lang.storeName ?? appName(ctx),
      description: meta.description,
      url,
      image: `${SITE}/${app.slug}/${app.icon}`,
      ...(lang.home.shots ? { screenshot: lang.home.shots.map((_, i) => SITE + shotUrl(ctx, i + 1)) } : {}),
      applicationCategory: app.category,
      operatingSystem: app.stores?.android === false ? 'iOS' : 'iOS, Android',
      inLanguage: app.languages.map((c) => ctx.langs[c].htmlLang),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
      author: PUBLISHER,
      publisher: PUBLISHER,
      ...(stores.length ? { sameAs: stores, installUrl: stores[0] } : {}),
    };
  } else if (d.faq) {
    data = {
      '@type': 'FAQPage',
      name: meta.title,
      url,
      inLanguage: lang.htmlLang,
      mainEntity: d.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: [...f.a, ...(f.ul ?? [])].map((t) => plain(t, ctx)).join(' ') },
      })),
    };
  } else if (page.id !== 'privacy') {
    data = {
      '@type': 'Article',
      headline: d.heading,
      description: meta.description,
      url,
      mainEntityOfPage: url,
      inLanguage: lang.htmlLang,
      image: `${SITE}/${app.slug}/${app.icon}`,
      ...(d.updated ? { dateModified: d.updated } : {}),
      // The "app" page is about the app itself; the other guides are about the game
      about: page.id === 'app'
        ? {
            '@type': 'MobileApplication',
            name: lang.storeName ?? appName(ctx),
            url: SITE + pageUrl(app, code, PAGES[0]),
            operatingSystem: 'iOS, Android',
            applicationCategory: app.category,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
          }
        : { '@type': 'Game', name: app.gameName ?? 'Mölkky' },
      author: PUBLISHER,
      publisher: PUBLISHER,
    };
  } else {
    return '';
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }, null, 2).replace(/</g, '\\u003c');
  return `\n  <script type="application/ld+json">\n${json}\n  </script>`;
}

function renderPage(ctx, page) {
  const { app, lang, code, langs } = ctx;
  const meta = page.id === 'home'
    ? { title: lang.home.title, description: lang.home.description }
    : { title: lang[page.id].title ?? `${lang[page.id].heading} – ${appName(ctx)}`, description: lang[page.id].description };
  const alt = Object.fromEntries(app.languages.map((c) => [c, pageUrl(app, c, page)]));
  const isDefault = code === app.defaultLanguage;
  return `<!doctype html>
<html lang="${lang.htmlLang}" data-lang="${code}" data-default="${isDefault}" data-alt='${JSON.stringify(alt)}'>
<head>
  ${head(ctx, page, meta)}${structuredData(ctx, page, meta)}
</head>
<body>
  <a class="skip" href="#main">${escapeHtml(lang.ui.skip)}</a>
  ${header(ctx, page)}
  <main id="main" tabindex="-1">
    ${page.id === 'home' ? homeMain(ctx) : docMain(ctx, page)}
  </main>
  ${footer(ctx)}
</body>
</html>
`;
}

// ---- build ----

/** French typography: a no-break space before ! ? : ; % and » and after «, so they never start a line. */
function frenchTypography(value) {
  if (typeof value === 'string') {
    return value.replace(/ ([!?:;%»])/g, ' $1').replace(/« /g, '« ');
  }
  if (Array.isArray(value)) return value.map(frenchTypography);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, frenchTypography(v)]));
  }
  return value;
}

function loadLanguage(slug, code) {
  const content = JSON.parse(read('_apps', slug, 'content', `${code}.json`));
  return content.htmlLang.startsWith('fr') ? frenchTypography(content) : content;
}

function buildApp(slug) {
  const app = JSON.parse(read('_apps', slug, 'app.json'));
  const langs = Object.fromEntries(app.languages.map((c) => [c, loadLanguage(slug, c)]));
  const mascotSource = app.mascot ? read('_apps', slug, app.mascot) : '';
  let count = 0;
  for (const code of app.languages) {
    const lang = langs[code];
    const mascot = mascotSource.replace(/\{\{mascotAlt\}\}/g, escapeHtml(lang.ui.mascotAlt ?? ''));
    const ctx = { app, lang, code, langs, mascot };
    for (const page of pagesFor(langs)) {
      const file = path.join(root, pageUrl(app, code, page).slice(1), 'index.html');
      write(file, renderPage(ctx, page));
      count += 1;
    }
  }
  console.log(`${slug}: ${count} pages`);
}

const wanted = process.argv[2];
const slugs = wanted
  ? [wanted]
  : fs.readdirSync(path.join(root, '_apps'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
for (const slug of slugs) buildApp(slug);
