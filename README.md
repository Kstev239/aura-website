# aura-website

The website of the Atleo app, served by GitHub Pages at https://atleo.de.

Plain HTML and CSS, no build step. German pages at the root, English pages under `/en/`.

- `index.html`, `en/index.html`: the landing pages, edited here.
- `kalorienbedarf-rechner/`, `en/calorie-calculator/`: the calorie calculator (`rechner.js`), it computes
  the same as `lib/support/helper/calorie_caluclation.dart` in the app: change both together.
- `konto-loeschen/`, `en/delete-account/`: how to delete the account, edited here. Google Play asks
  for this URL in the Data safety form.
- `datenschutz/`, `nutzungsbedingungen/`, `impressum/` and `en/privacy/`, `en/terms/`, `en/imprint/`:
  **generated** from the legal texts of the app, don't edit them here. After changing the texts in the
  app repo, run there (with this repo next to it):

  ```bash
  flutter test tool/website/export_legal_pages.dart --dart-define=OUT=../aura-website
  ```

  and commit the changed pages here.
- `sitemap.xml` and `robots.txt`: for search engines. After changing a page, update its `lastmod`
  in the sitemap; add new pages there with their language counterpart.
- `CNAME`: the custom domain for GitHub Pages. `.nojekyll`: serves the files as they are (also
  `.well-known/` for app links later).

- `img/screens/de|en/`: app screenshots for the landing pages (JPEG, 598 px wide, from the store
  screenshots). `fonts/`: Plus Jakarta Sans, the font of the app (OFL), served from this site.
- `site.js`: optional enhancements of the landing pages (reveal on scroll), the pages work without it.

No cookies, no tracking, no external resources (the font is served from this site), see the privacy policy.

## App Store links

The App Store links carry campaign parameters (`pt=127356437`, `ct=web-<lang>-<page>`, e.g. `web-de-home`, `web-de-rechner`, `web-en-home`, `web-en-calculator`). App Store Connect → Analytics → Acquisition → Campaigns shows the views and downloads per campaign. Use the same pattern for new pages; the JSON-LD `installUrl`/`downloadUrl` stay without parameters.
