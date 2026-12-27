// Writes the front page of the site in every language: index.html (English, the address
// PumpSniper's store pages link to) and fi/, fr/, es-MX/, ja/. Every app is a card. Run after a change
// to the texts or the store links below:
//
//   node _template/hub.mjs
//
// Fonts and colours come from the shared app page stylesheet; nothing is loaded from other sites.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://haraltti.github.io';
const EMAIL = 'haraltti.apps@gmail.com';

/** Store links of each app; null while the app is not in that store. */
const STORES = {
  pumpsniper: {
    ios: 'https://apps.apple.com/app/id6763744786',
    android: 'https://play.google.com/store/apps/details?id=com.haraltti.pumpsniper',
  },
  molkkygame: {
    ios: 'https://apps.apple.com/app/id6821687734',
    android: 'https://play.google.com/store/apps/details?id=com.haraltti.molkkygame',
  },
  molkky: {
    ios: 'https://apps.apple.com/app/id6818517936',
    android: 'https://play.google.com/store/apps/details?id=com.haraltti.fifty',
  },
  // false: not coming to that store for now.
  cornhole: { ios: 'https://apps.apple.com/app/id6849230382', android: false },
};

const LANGS = [
  { code: 'en', name: 'English', dir: '' },
  { code: 'fi', name: 'Suomi', dir: 'fi/' },
  { code: 'fr', name: 'Français', dir: 'fr/' },
  { code: 'es-MX', name: 'Español', dir: 'es-MX/' },
  { code: 'ja', name: '日本語', dir: 'ja/' },
];

const T = {
  en: {
    title: 'Haraltti Apps – free games and apps made in Finland',
    description:
      'Haraltti Apps makes small, free games and apps in Finland: a Mölkky game and score keeper, a daily cornhole puzzle and the PumpSniper token scanner.',
    tagline: 'Small, free apps made in Finland.',
    language: 'Language',
    pumpsniper: { text: 'Track new Solana tokens in real time.', about: 'About PumpSniper', icon: 'PumpSniper app icon' },
    game: {
      name: 'Fifty – Mölkky Game',
      text: 'A Mölkky throwing game with a new puzzle every day: land on exactly 50 in as few throws as you can.',
      play: 'Play in your browser',
      about: 'About the game',
      icon: 'Fifty – Mölkky Game app icon',
    },
    counter: {
      name: 'Fifty – Mölkky Score Keeper',
      text: 'Playing real Mölkky in the yard? Tap the fallen pins and the app keeps the score and follows the rules.',
      about: 'About the score keeper',
      icon: 'Fifty – Mölkky Score Keeper app icon',
    },
    cornhole: {
      text: 'A cornhole puzzle every day: toss bags at the board and land on exactly 21. With a score counter for real games.',
      play: 'Play in your browser',
      about: 'About the game',
      icon: 'Cornhole Daily app icon',
    },
    soonBoth: 'Coming soon to the App Store and Google Play.',
    soonIos: 'Coming soon to the App Store.',
    soonAndroid: 'Coming soon to Google Play.',
    madeBy: 'Haraltti Apps is made by Harri Heikkilä in Finland.',
    contact: 'Contact',
  },
  fi: {
    title: 'Haraltti Apps – ilmaisia pelejä ja sovelluksia Suomesta',
    description:
      'Haraltti Apps tekee pieniä, ilmaisia pelejä ja sovelluksia: mölkkypeli ja mölkyn pistelaskuri, päivän cornhole-pulma ja PumpSniper-tokenskanneri.',
    tagline: 'Pieniä, ilmaisia sovelluksia Suomesta.',
    language: 'Kieli',
    pumpsniper: { text: 'Seuraa uusia Solana-tokeneita reaaliajassa.', about: 'Lisää PumpSniperista', icon: 'PumpSniperin kuvake' },
    game: {
      name: 'Fifty – Mölkkypeli',
      text: 'Mölkkyyn perustuva heittopeli, jossa on joka päivä uusi pulma: osu tasan 50 pisteeseen mahdollisimman harvalla heitolla.',
      play: 'Pelaa selaimessa',
      about: 'Lisää pelistä',
      icon: 'Fifty – Mölkkypelin kuvake',
    },
    counter: {
      name: 'Fifty – Mölkky-pistelaskuri',
      text: 'Pelaatko oikeaa mölkkyä pihalla? Napauta kaatuneet keilat, ja appi laskee pisteet ja hoitaa säännöt.',
      about: 'Lisää pistelaskurista',
      icon: 'Fifty – Mölkky-pistelaskurin kuvake',
    },
    cornhole: {
      text: 'Joka päivä uusi cornhole-pulma: heitä pusseja laudalle ja pääse tasan 21:een. Mukana pistelaskuri oikeisiin peleihin.',
      play: 'Pelaa selaimessa',
      about: 'Lisää pelistä',
      icon: 'Cornhole Dailyn kuvake',
    },
    soonBoth: 'Tulossa pian App Storeen ja Google Playhin.',
    soonIos: 'Tulossa pian App Storeen.',
    soonAndroid: 'Tulossa pian Google Playhin.',
    madeBy: 'Haraltti Appsin tekee Harri Heikkilä Suomessa.',
    contact: 'Yhteystiedot',
  },
  fr: {
    title: 'Haraltti Apps – jeux et applis gratuits de Finlande',
    description:
      'Haraltti Apps crée de petits jeux et applis gratuits en Finlande : un jeu et un compteur de mölkky, un défi de cornhole par jour et le scanner PumpSniper.',
    tagline: 'De petites applis gratuites, faites en Finlande.',
    language: 'Langue',
    pumpsniper: { text: 'Suis les nouveaux tokens Solana en temps réel (appli en anglais et en finnois).', about: 'En savoir plus sur PumpSniper', icon: 'Icône de PumpSniper' },
    game: {
      name: 'Fifty – Mölkky jeu',
      text: 'Un jeu de lancer basé sur le mölkky, avec un nouveau défi chaque jour : atteins 50 pile en aussi peu de lancers que possible.',
      play: 'Jouer dans le navigateur',
      about: 'En savoir plus sur le jeu',
      icon: 'Icône de Fifty – Mölkky jeu',
    },
    counter: {
      name: 'Fifty – Mölkky compteur',
      text: 'Tu joues au vrai mölkky dehors ? Touche les quilles tombées : l’appli compte les points et applique les règles.',
      about: 'En savoir plus sur le compteur',
      icon: 'Icône de Fifty – Mölkky compteur',
    },
    cornhole: {
      text: 'Un défi de cornhole chaque jour : lance des sacs sur la planche et atteins 21 pile. Avec un compteur de points pour les vraies parties.',
      play: 'Jouer dans le navigateur',
      about: 'À propos du jeu',
      icon: 'Icône de l’app Cornhole Daily',
    },
    soonBoth: 'Bientôt sur l’App Store et Google Play.',
    soonIos: 'Bientôt sur l’App Store.',
    soonAndroid: 'Bientôt sur Google Play.',
    madeBy: 'Haraltti Apps est créé par Harri Heikkilä, en Finlande.',
    contact: 'Contact',
  },
  'es-MX': {
    title: 'Haraltti Apps – juegos y apps gratis de Finlandia',
    description:
      'Haraltti Apps crea juegos y apps gratis en Finlandia: un juego y un marcador de mölkky, un reto diario de cornhole y el escáner de tokens PumpSniper.',
    tagline: 'Apps pequeñas y gratis, hechas en Finlandia.',
    language: 'Idioma',
    pumpsniper: { text: 'Sigue los nuevos tokens de Solana en tiempo real (app en inglés y finlandés).', about: 'Más sobre PumpSniper', icon: 'Ícono de PumpSniper' },
    game: {
      name: 'Fifty – Mölkky juego',
      text: 'Un juego de tiro basado en el mölkky, con un reto nuevo cada día: llega a 50 exactos en la menor cantidad de tiros.',
      play: 'Jugar en el navegador',
      about: 'Más sobre el juego',
      icon: 'Ícono de Fifty – Mölkky juego',
    },
    counter: {
      name: 'Fifty – Mölkky marcador',
      text: '¿Juegas mölkky de verdad en el jardín? Toca los bolos caídos y la app lleva los puntos y aplica las reglas.',
      about: 'Más sobre el marcador',
      icon: 'Ícono de Fifty – Mölkky marcador',
    },
    cornhole: {
      text: 'Un reto de cornhole cada día: lanza bolsas a la tabla y llega a 21 exactos. Con marcador para partidas reales.',
      play: 'Juega en el navegador',
      about: 'Sobre el juego',
      icon: 'Ícono de la app Cornhole Daily',
    },
    soonBoth: 'Pronto en la App Store y en Google Play.',
    soonIos: 'Pronto en la App Store.',
    soonAndroid: 'Pronto en Google Play.',
    madeBy: 'Haraltti Apps lo hace Harri Heikkilä en Finlandia.',
    contact: 'Contacto',
  },
  ja: {
    title: 'Haraltti Apps – フィンランド生まれの無料ゲームとアプリ',
    description:
      'Haraltti Appsはフィンランドの個人開発の無料ゲーム・アプリです。モルックゲームとスコアアプリ、毎日のコーンホールパズル、PumpSniper。',
    tagline: 'フィンランド生まれの、小さな無料アプリ。',
    language: '言語',
    pumpsniper: { text: 'Solanaの新しいトークンをリアルタイムで追跡（アプリは英語とフィンランド語）。', about: 'PumpSniperについて', icon: 'PumpSniperのアイコン' },
    game: {
      name: 'Fifty – モルックゲーム',
      text: 'モルックのルールで遊ぶ投てきゲーム。毎日新しいパズルが登場：できるだけ少ない投数でぴったり50点を目指そう。',
      play: 'ブラウザで遊ぶ',
      about: 'ゲームについて',
      icon: 'Fifty – モルックゲームのアイコン',
    },
    counter: {
      name: 'Fifty – Mölkky Score Keeper',
      text: '庭や公園で本物のモルックをするなら。倒れたスキットルをタップするだけで、得点を数えてルールどおりに進めてくれます。',
      about: 'スコアアプリについて',
      icon: 'Fifty – Mölkky Score Keeperのアイコン',
    },
    cornhole: {
      text: '毎日新しいコーンホールパズル。バッグをボードに投げて、ぴったり21点を目指そう。本物の試合用のスコア計算付き。',
      play: 'ブラウザで遊ぶ',
      about: 'ゲームについて',
      icon: 'Cornhole Dailyのアイコン',
    },
    soonBoth: 'App StoreとGoogle Playで近日公開。',
    soonIos: 'App Storeで近日公開。',
    soonAndroid: 'Google Playで近日公開。',
    madeBy: 'Haraltti Appsは、フィンランドのHarri Heikkiläが作っています。',
    contact: 'お問い合わせ',
  },
};

const APPLE_SVG =
  '<svg viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141 8 184.8 8 273.5c0 26.2 4.8 53.3 14.4 81.2 12.8 37.3 59 128.8 107.2 127.3 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-84 102.6-121.4-65.2-30.7-65.7-90-65.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>';
const PLAY_SVG =
  '<svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true"><path d="M325.3 234.3L104.6 13.6c-5-3.9-11.9-4.7-17.6-1.6-5.7 3.1-9 9.3-8.4 15.7v456.6c-.6 6.4 2.7 12.6 8.4 15.7 5.7 3.1 12.6 2.3 17.6-1.6l220.7-220.7c8.6-8.6 8.6-22.7 0-31.4zm42.7-14.9l-49.8-28.7-56.4 56.3 56.4 56.3 49.9-28.8c16-10.4 16-33.7-.1-55.1z"/></svg>';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function storeButtons(stores) {
  const out = [];
  if (stores.ios) out.push(`<a class="btn primary" href="${stores.ios}">\n            ${APPLE_SVG}\n            App Store\n          </a>`);
  if (stores.android) out.push(`<a class="btn primary" href="${stores.android}">\n            ${PLAY_SVG}\n            Google Play\n          </a>`);
  return out;
}

function soonLine(t, stores) {
  if (!stores.ios && stores.android === false) return `\n        <p class="soon">${esc(t.soonIos)}</p>`;
  if (!stores.ios && !stores.android) return `\n        <p class="soon">${esc(t.soonBoth)}</p>`;
  if (!stores.ios) return `\n        <p class="soon">${esc(t.soonIos)}</p>`;
  if (!stores.android) return `\n        <p class="soon">${esc(t.soonAndroid)}</p>`;
  return '';
}

function card({ slug, icon, name, href, text, actions, soon }) {
  return `      <li class="app">
        <div class="app-top">
          <img src="/assets/hub/${slug}-128.png" alt="${esc(icon)}" width="64" height="64">
          <h2><a href="${href}">${esc(name)}</a></h2>
        </div>
        <p>${esc(text)}</p>
        <div class="actions">
          ${actions.join('\n          ')}
        </div>${soon}
      </li>`;
}

/** The languages of an app built from _apps/<slug>/app.json. */
const appLanguages = (slug) => JSON.parse(fs.readFileSync(path.join(root, '_apps', slug, 'app.json'), 'utf8')).languages;

function page(lang) {
  const t = T[lang.code];
  // The app pages use the same language folders, where the app has that language
  // PumpSniper's page is written by hand, in English and Finnish
  const pumpsniperPage = lang.code === 'fi' ? '/pumpsniper/fi/' : lang.code === 'ja' ? '/pumpsniper/ja/' : lang.code === 'fr' ? '/pumpsniper/fr/' : '/pumpsniper/';
  const appDir = (slug) => (appLanguages(slug).includes(lang.code) ? lang.dir : '');
  const playLink = lang.code === 'en' ? '/molkkygame/play/?lang=en' : `/molkkygame/play/${lang.code}/`;
  const cornholePlay = lang.code === 'en' ? '/cornhole/play/?lang=en' : `/cornhole/play/${lang.code}/`;
  const url = `${SITE}/${lang.dir}`;
  const alternates = LANGS.map((l) => `  <link rel="alternate" hreflang="${l.code}" href="${SITE}/${l.dir}">`)
    .concat(`  <link rel="alternate" hreflang="x-default" href="${SITE}/">`)
    .join('\n');
  const langNav = LANGS.map(
    (l) =>
      `<a href="/${l.dir}" hreflang="${l.code}" lang="${l.code}"${l.code === lang.code ? ' aria-current="true"' : ''}>${l.name}</a>`,
  ).join('\n        ');

  const cards = [
    card({
      slug: 'pumpsniper',
      icon: t.pumpsniper.icon,
      name: 'PumpSniper',
      href: pumpsniperPage,
      text: t.pumpsniper.text,
      actions: [...storeButtons(STORES.pumpsniper), `<a class="btn" href="${pumpsniperPage}">${esc(t.pumpsniper.about)}</a>`],
      soon: soonLine(t, STORES.pumpsniper),
    }),
    card({
      slug: 'molkkygame',
      icon: t.game.icon,
      name: t.game.name,
      href: `/molkkygame/${appDir('molkkygame')}`,
      text: t.game.text,
      actions: [
        `<a class="btn primary" href="${playLink}">${esc(t.game.play)}</a>`,
        ...storeButtons(STORES.molkkygame),
        `<a class="btn" href="/molkkygame/${appDir('molkkygame')}">${esc(t.game.about)}</a>`,
      ],
      soon: soonLine(t, STORES.molkkygame),
    }),
    card({
      slug: 'molkky',
      icon: t.counter.icon,
      name: t.counter.name,
      href: `/molkky/${appDir('molkky')}`,
      text: t.counter.text,
      actions: [...storeButtons(STORES.molkky), `<a class="btn" href="/molkky/${appDir('molkky')}">${esc(t.counter.about)}</a>`],
      soon: soonLine(t, STORES.molkky),
    }),
    card({
      slug: 'cornhole',
      icon: t.cornhole.icon,
      name: 'Cornhole Daily',
      href: `/cornhole/${appDir('cornhole')}`,
      text: t.cornhole.text,
      actions: [
        `<a class="btn primary" href="${cornholePlay}">${esc(t.cornhole.play)}</a>`,
        ...storeButtons(STORES.cornhole),
        `<a class="btn" href="/cornhole/${appDir('cornhole')}">${esc(t.cornhole.about)}</a>`,
      ],
      soon: soonLine(t, STORES.cornhole),
    }),
  ];

  // Search Console verifies the site with this tag on the root page; it must stay there.
  const verification =
    lang.code === 'en' ? '\n  <meta name="google-site-verification" content="BDCVcfU_uOb8fAYA-yDwdvN5z1jc4ykCGvjeMhq8YuM">' : '';

  // Who publishes the apps, for search engines and AI assistants (schema.org JSON-LD).
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE}/#org`,
        name: 'Haraltti Apps',
        url: `${SITE}/`,
        logo: `${SITE}/assets/hub/logo-512.png`,
        email: EMAIL,
      },
      { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Haraltti Apps', url: `${SITE}/`, inLanguage: lang.code, publisher: { '@id': `${SITE}/#org` } },
      {
        '@type': 'ItemList',
        name: 'Haraltti Apps',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'PumpSniper', url: `${SITE}${pumpsniperPage}` },
          { '@type': 'ListItem', position: 2, name: t.game.name, url: `${SITE}/molkkygame/${appDir('molkkygame')}` },
          { '@type': 'ListItem', position: 3, name: t.counter.name, url: `${SITE}/molkky/${appDir('molkky')}` },
          { '@type': 'ListItem', position: 4, name: 'Cornhole Daily', url: `${SITE}/cornhole/${appDir('cornhole')}` },
        ],
      },
    ],
  }, null, 2).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${lang.code}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(t.title)}</title>
  <meta name="description" content="${esc(t.description)}">${verification}
  <link rel="canonical" href="${url}">
${alternates}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Haraltti Apps">
  <meta property="og:title" content="${esc(t.title)}">
  <meta property="og:description" content="${esc(t.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/assets/hub/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <!-- Google shows the front page's icon for every page of this address in its results. -->
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/hub/logo-192.png">
  <link rel="icon" type="image/svg+xml" href="/assets/hub/logo.svg">
  <link rel="apple-touch-icon" href="/assets/hub/apple-touch-icon.png">
  <!-- The fonts are fetched with the stylesheet, so the text does not reflow when they arrive. -->
  <link rel="preload" href="/assets/apppages/fonts/Barlow_500Medium.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="preload" href="/assets/apppages/fonts/Barlow_700Bold.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="preload" href="/assets/apppages/fonts/BarlowCondensed_800ExtraBold.ttf" as="font" type="font/ttf" crossorigin>
  <link rel="stylesheet" href="/assets/apppages/apppages.css">
  <script type="application/ld+json">
${ld}
  </script>
  <!-- Made by _template/hub.mjs: edit the texts there, not here. PumpSniper comes first, because
       its store pages link to this address. -->
  <style>
    .hub { width: 100%; max-width: 980px; margin: 0 auto; padding: 28px 16px 32px; flex: 1; }
    .hub-head .lang { margin-bottom: 22px; }
    .hub-head h1 { font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif; font-weight: 800;
      font-size: clamp(44px, 9vw, 64px); line-height: 1; margin: 0; color: var(--link); display: flex; align-items: center; gap: 16px; }
    .hub-head h1 img { width: 1.15em; height: 1.15em; flex: none; }
    .hub-head p { margin: 10px 0 0; color: var(--muted); font-size: 19px; max-width: 34em; }
    .apps { list-style: none; margin: 32px 0 0; padding: 0; display: grid; gap: 16px;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
    .app { background: var(--surface); border: 1px solid var(--border); border-radius: 20px;
      padding: 20px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
    .app-top { display: flex; gap: 14px; align-items: center; }
    .app-top img { width: 64px; height: 64px; border-radius: 15px; flex: none; }
    .app h2 { margin: 0; font-size: 22px; line-height: 1.2; text-wrap: balance; }
    .app h2 a { color: var(--ink); text-decoration: none; }
    .app h2 a:hover { text-decoration: underline; }
    .app p { margin: 0; color: var(--muted); }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
    .btn { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 16px;
      border-radius: 12px; font-weight: 700; font-size: 16px; text-decoration: none;
      border: 2px solid var(--border); color: var(--ink); background: var(--surface); }
    .btn.primary { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
    .btn svg { width: 18px; height: 18px; flex: none; }
    .btn:focus-visible { outline: 3px solid var(--focus); outline-offset: 2px; }
    .soon { font-size: 15px; color: var(--muted); }
    .hub-foot { border-top: 1px solid var(--border); padding: 20px 16px 28px; text-align: center;
      color: var(--muted); font-size: 15px; }
    .hub-foot p { margin: 4px 0; }
  </style>
</head>
<body>
  <main class="hub">
    <header class="hub-head">
      <nav class="lang" aria-label="${esc(t.language)}">
        ${langNav}
      </nav>
      <h1><img src="/assets/hub/logo.svg" alt="" width="72" height="72">Haraltti Apps</h1>
      <p>${esc(t.tagline)}</p>
    </header>

    <ul class="apps">
${cards.join('\n\n')}
    </ul>
  </main>

  <footer class="hub-foot">
    <p>${esc(t.madeBy)}</p>
    <p>${esc(t.contact)}: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
  </footer>
</body>
</html>
`;
}

for (const lang of LANGS) {
  const dir = path.join(root, lang.dir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(lang));
}

// The page for addresses that do not exist (GitHub Pages serves 404.html): it speaks the visitor's
// language and links to the front page and the apps.
const LOST = {
  en: ['Page not found', 'This address does not lead anywhere. You will find all the apps on the front page.', 'To the front page'],
  fi: ['Sivua ei löytynyt', 'Tästä osoitteesta ei löydy mitään. Kaikki sovellukset ovat etusivulla.', 'Etusivulle'],
  fr: ['Page introuvable', 'Cette adresse ne mène nulle part. Toutes les applis sont sur la page d’accueil.', 'Vers la page d’accueil'],
  'es-MX': ['Página no encontrada', 'Esta dirección no lleva a ninguna parte. Todas las apps están en la página principal.', 'Ir a la página principal'],
  ja: ['ページが見つかりません', 'このアドレスにはページがありません。すべてのアプリはトップページにあります。', 'トップページへ'],
};
fs.writeFileSync(
  path.join(root, '404.html'),
  `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${LOST.en[0]} – Haraltti Apps</title>
  <link rel="icon" type="image/svg+xml" href="/assets/hub/logo.svg">
  <link rel="stylesheet" href="/assets/apppages/apppages.css">
</head>
<body>
  <main class="wrap" style="padding-top:56px;text-align:center">
    <img src="/assets/hub/logo.svg" alt="Haraltti Apps" width="96" height="96">
    <h1 style="margin-top:20px">${LOST.en[0]}</h1>
    <p>${LOST.en[1]}</p>
    <p class="badges" style="justify-content:center"><a class="badge live play" href="/"><span class="big">${LOST.en[2]}</span></a></p>
  </main>
  <script>
    (function () {
      var texts = ${JSON.stringify(LOST)};
      // The language of the address (/molkky/fi/…), otherwise the browser's.
      var found = location.pathname.match(/\\/(fi|fr|es-MX|ja)(\\/|$)/);
      var base = (navigator.language || 'en').split('-')[0];
      var code = found ? found[1] : base === 'es' ? 'es-MX' : texts[base] ? base : 'en';
      var t = texts[code];
      document.documentElement.lang = code;
      document.title = t[0] + ' – Haraltti Apps';
      document.querySelector('h1').textContent = t[0];
      document.querySelector('h1 + p').textContent = t[1];
      document.querySelector('.badge').href = code === 'en' ? '/' : '/' + code + '/';
      document.querySelector('.badge .big').textContent = t[2];
    })();
  </script>
</body>
</html>
`,
);
console.log(`Front page: ${LANGS.length} languages`);
