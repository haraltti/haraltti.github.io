# App pages

Static pages (home, privacy policy, support) for each app, in several languages. No build
tools needed except Node. The generated pages are committed, because GitHub Pages serves
the repository as it is.

```
_apps/<slug>/app.json            name, developer, contact e-mail, languages, store links, colours
_apps/<slug>/mascot.svg          optional picture for the home page (use {{mascotAlt}} as the <title>)
_apps/<slug>/content/<lang>.json all the texts of the three pages in that language
_template/build.mjs              generator
_template/check.mjs              checks the generated pages
assets/apppages/                 shared stylesheet, language script and self-hosted fonts
<slug>/                          generated pages (English at the root, other languages in folders)
```

## Build and check

```
node _template/build.mjs          # all apps (or: node _template/build.mjs <slug>)
node _template/check.mjs
node _template/sitemap.mjs        # when pages were added
```

## Adding a new app

1. Copy `_apps/molkky` to `_apps/<slug>`.
2. Edit `app.json` (name, `slug`, colours, languages, store links), the `content/*.json` files and `mascot.svg`.
3. Put `icon.png` (512 px) and `apple-touch-icon.png` (180 px) into `<slug>/`.
4. Run the build and the check, commit, push.

The pages will be at `https://haraltti.github.io/<slug>/`, `…/privacy/` and `…/support/`
(`/<lang>/` for the other languages), which are the URLs to give to the App Store and Google Play.

## Guides, structured data, IndexNow and llms.txt

- **Guides:** an app's content files may have `rules`, `scoring`, `faq` and `tips`. Each is built (as
  `rules/`, `scoring/`, `faq/`, `tips/`) only when every language has it, and needs its `ui.navRules`,
  `ui.navScoring`, `ui.navFaq` or `ui.navTips` label. `rules` is in the header; the others are in the footer and
  linked from the rules page. `sections` pages are articles, `faq` pages are questions and answers.
- **Structured data:** every page except the privacy policy gets schema.org JSON-LD from
  `build.mjs` (the app on the home page, `FAQPage` on support and FAQ pages, `Article` on guides),
  and the front page from `hub.mjs` (Organization and the app list). `check.mjs` validates it.
- **IndexNow:** after a push, `node _template/indexnow.mjs` tells Bing (which ChatGPT and Copilot
  search on) that the pages changed. The key file `<key>.txt` at the root must stay.
- **llms.txt** at the root describes the site for AI assistants. It is written by hand: update it
  when an app or a guide is added.

## Pictures and logo

- **App pictures** on the home pages (`<slug>/shots/<lang>-<n>.webp`) come from the store screenshots:
  `python _template/shots.py` (needs Pillow). Their alt texts are `home.shots` in the content files.
- **Link previews:** `ogImage` in app.json. The front page uses `assets/hub/og.png`.
- **Logo:** `assets/hub/logo.svg` and the PNG sizes beside it, plus `favicon.ico` at the root. Google shows the
  front page's icon for every page of this address.
- **404.html** is written by `hub.mjs`. **sitemap.mjs** takes the dates from git.

## Content files

Texts may use `[text](https://…)` for links, `[text](page:privacy)` for another page of the
same app, `**bold**`, `{email}` and `{app}`. Everything else is escaped. French texts get no-break
spaces before `! ? : ; %` automatically.

## Languages

Every language has its own page. On the English (default) page the saved choice wins, otherwise
the browser's language decides (`assets/apppages/lang.js`); the language links in the header
save the choice. Pages in other languages never redirect.

## Privacy

Fonts are served from this site, and no page loads anything from another website, so visitors'
IP addresses are not sent to third parties. Keep it that way: `check.mjs` fails otherwise.
