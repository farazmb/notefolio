# NoteFolio

NoteFolio is a static Astro site with banknote serial-number, note-identification,
production-reference and collection tools. It is built for Apache/cPanel hosting at
`https://notefolio.online`.

## Requirements

- Node.js `>=22.23.4` (see `package.json`)
- npm

## Local development

```sh
npm ci
npm run dev
```

The site runs at `http://localhost:4321/`. Source files are under `src/`; public
static assets are under `public/`.

## Production checks

```sh
npm test
npm run check
npm run build
npm run qa
```

`npm test` covers shared serial-pattern rules, CSV cell safety and tool-registry
integrity. `npm run qa` checks the generated output under `dist/` for canonical
URLs, titles, descriptions, H1s, internal links and fragments, route orphans,
and sitemap consistency. Run the build before the generated-output QA check.
`npm run check` runs Astro's diagnostics and TypeScript checks.

## Project architecture

- `src/data/tools.ts` is the typed registry used for homepage cards and the shared
  navigation and footer.
- `src/components/` contains the reusable header, mobile menu, footer, SEO head,
  breadcrumbs and related-tools components.
- `src/lib/serial-patterns.ts` contains shared numeric pattern rules.
- `src/pages/` contains the static routes, including policy pages, a custom 404,
  `robots.txt` and `sitemap.xml`.
- Collection entries are kept in browser IndexedDB; export a JSON backup to move
  them between devices.

## Apache/cPanel deployment

1. Run `npm ci`, `npm test`, `npm run build` and `npm run qa` locally.
2. Upload the contents of `dist/` (not the `dist` directory itself) to the
   domain's document root, commonly `public_html/`.
3. Keep the generated `.htaccess`, `robots.txt`, `sitemap.xml`, assets and
   route directories in the document root.
4. Confirm the host serves HTTPS, the non-WWW hostname, directory routes with
   trailing slashes, and the custom `404.html`.
5. After deployment, inspect the live sitemap and representative URLs in a
   browser and in Google Search Console.

The Apache rules redirect HTTP and `www` requests to the production origin,
normalize direct `index.html` requests and use directory routes. The site has no
runtime server requirement.

## Data and privacy notes

Reference links point to issuing authorities or other sources displayed by each
tool. Coverage can be incomplete or historical; tool results are not
authentication or appraisals. Serial values put into URL parameters may appear in
browser history and hosting access logs. Collection data is browser-local and
should be backed up by the visitor.
