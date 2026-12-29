import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

const dist = resolve("dist");
const origin = "https://notefolio.online";

function findHtmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return findHtmlFiles(path);
    return entry.isFile() && entry.name.endsWith(".html") ? [path] : [];
  });
}

function routeForFile(file) {
  const path = relative(dist, file).split(sep).join("/");
  if (path === "index.html") return "/";
  if (path.endsWith("/index.html")) return `/${path.slice(0, -"index.html".length)}`;
  return `/${path}`;
}

function fileForUrl(url) {
  const cleanPath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const candidates = cleanPath.endsWith("/")
    ? [join(dist, cleanPath, "index.html")]
    : [join(dist, cleanPath), join(dist, cleanPath, "index.html")];
  return candidates.find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  );
}

const htmlFiles = findHtmlFiles(dist);
const indexable = htmlFiles.filter((file) => routeForFile(file) !== "/404.html");
const pages = new Map(indexable.map((file) => [routeForFile(file), readFileSync(file, "utf8")]));
const incoming = new Map([...pages.keys()].map((route) => [route, 0]));
const titles = new Set();
const descriptions = new Set();
let brokenLinks = 0;
let trailingSlashIssues = 0;

function metaContent(html, attribute, value) {
  const tag = new RegExp(
    `<meta\\b[^>]*\\b${attribute}=["']${value}["'][^>]*>`,
    "i",
  ).exec(html)?.[0];
  return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1];
}

for (const [route, html] of pages) {
  const canonicalTags = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  assert.equal(canonicalTags.length, 1, `${route}: expected exactly one canonical`);
  const canonicalHref = canonicalTags[0][0].match(/\bhref=["']([^"']+)["']/i)?.[1];
  assert.ok(canonicalHref, `${route}: canonical href missing`);
  const canonical = new URL(canonicalHref);
  assert.equal(canonical.origin, origin, `${route}: wrong canonical origin`);
  assert.equal(canonical.pathname, route, `${route}: canonical route mismatch`);
  assert.equal(canonical.search, "", `${route}: canonical contains query parameters`);
  assert.equal(canonical.hash, "", `${route}: canonical contains a fragment`);
  assert.equal(metaContent(html, "property", "og:url"), canonicalHref, `${route}: Open Graph URL mismatch`);

  const openGraphImage = metaContent(html, "property", "og:image");
  assert.ok(openGraphImage, `${route}: Open Graph image missing`);
  assert.equal(metaContent(html, "name", "twitter:image"), openGraphImage, `${route}: Twitter image mismatch`);
  assert.equal(metaContent(html, "name", "twitter:card"), "summary_large_image", `${route}: Twitter card type mismatch`);

  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  assert.ok(title, `${route}: title missing`);
  assert.ok(!titles.has(title), `${route}: duplicate title "${title}"`);
  titles.add(title);

  const descriptionTags = [...html.matchAll(/<meta\b[^>]*\bname=["']description["'][^>]*>/gi)];
  assert.equal(descriptionTags.length, 1, `${route}: expected one meta description`);
  const description = descriptionTags[0][0].match(/\bcontent=["']([^"']*)["']/i)?.[1];
  assert.ok(description?.trim(), `${route}: empty description`);
  assert.ok(!descriptions.has(description), `${route}: duplicate description`);
  descriptions.add(description);

  assert.equal([...html.matchAll(/<h1\b/gi)].length, 1, `${route}: expected one H1`);

  let breadcrumbCount = 0;
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const schema = JSON.parse(match[1]);
    const graph = schema["@graph"] ?? [schema];
    for (const item of graph.filter((entry) => entry["@type"] === "BreadcrumbList")) {
      breadcrumbCount += 1;
      assert.ok(item.itemListElement.length >= 2, `${route}: breadcrumb schema is too short`);
      item.itemListElement.forEach((entry, index) => {
        assert.equal(entry.position, index + 1, `${route}: breadcrumb positions are not sequential`);
        const itemUrl = new URL(entry.item);
        assert.equal(itemUrl.origin, origin, `${route}: breadcrumb has a non-production URL`);
        assert.equal(itemUrl.search, "", `${route}: breadcrumb item has a query`);
      });
    }
  }
  if (route !== "/") {
    assert.equal(breadcrumbCount, 1, `${route}: expected exactly one breadcrumb schema`);
  }

  const ids = new Set();
  for (const match of html.matchAll(/\bid=["']([^"']+)["']/gi)) {
    assert.ok(!ids.has(match[1]), `${route}: duplicate id "${match[1]}"`);
    ids.add(match[1]);
  }

  for (const match of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)) {
    const href = match[1].replaceAll("&amp;", "&");
    if (!href || /^(?:mailto:|tel:|javascript:|data:)/i.test(href)) continue;

    let url;
    try {
      url = new URL(href, `${origin}${route}`);
    } catch {
      brokenLinks += 1;
      console.error(`${route}: invalid anchor URL ${href}`);
      continue;
    }
    if (url.origin !== origin) continue;

    const targetFile = fileForUrl(url);
    if (!targetFile) {
      brokenLinks += 1;
      console.error(`${route}: missing internal target ${href}`);
      continue;
    }

    const targetRoute = routeForFile(targetFile);
    if (pages.has(targetRoute)) {
      incoming.set(targetRoute, (incoming.get(targetRoute) ?? 0) + 1);
      if (targetRoute !== "/" && !url.pathname.endsWith("/")) {
        trailingSlashIssues += 1;
        console.error(`${route}: non-canonical internal path ${href}`);
      }
    }

    if (url.hash) {
      const targetHtml = readFileSync(targetFile, "utf8");
      const anchorId = decodeURIComponent(url.hash.slice(1));
      if (!new RegExp(`\\bid=["']${anchorId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`).test(targetHtml)) {
        brokenLinks += 1;
        console.error(`${route}: missing fragment target ${href}`);
      }
    }
  }
}

const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const expectedUrls = [...pages.keys()].sort().map((route) => `${origin}${route}`);
assert.deepEqual(sitemapUrls.sort(), expectedUrls, "sitemap must exactly match indexable HTML routes");
assert.ok(!sitemap.includes("/404.html"), "404 route must not appear in sitemap");
assert.ok(existsSync(join(dist, "robots.txt")), "robots.txt was not generated");
assert.ok(existsSync(join(dist, "og-notefolio.png")), "social image was not generated");
const errorPage = readFileSync(join(dist, "404.html"), "utf8");
assert.equal(metaContent(errorPage, "name", "robots")?.startsWith("noindex"), true, "404 page must be noindex");

const registry = readFileSync(resolve("src/data/tools.ts"), "utf8");
const registeredRoutes = [...registry.matchAll(/\bhref:\s*"(\/[^"]+\/)"/g)].map((match) => match[1]);
assert.equal(registeredRoutes.length, 15, "tool registry must contain fifteen routes");
const homepage = pages.get("/");
const toolsSection = homepage?.match(/<section\b[^>]*\bid="tools"[^>]*>[\s\S]*?<\/section>/i)?.[0];
assert.ok(toolsSection, "homepage tools section missing");
const homepageRoutes = [...toolsSection.matchAll(/<a\b[^>]*\bhref=["']([^"'?#]+\/)["']/gi)].map((match) => match[1]);
assert.deepEqual([...new Set(homepageRoutes)].sort(), [...registeredRoutes].sort(), "homepage tools must match the registry");
const currenciesSection = homepage?.match(/<section\b[^>]*\bid="currencies"[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? "";
assert.match(currenciesSection, /href=["']\/uk-banknote-serial-number-lookup\/["']/);
assert.match(currenciesSection, /href=["']\/australian-banknote-serial-number-lookup\/["']/);

assert.equal(brokenLinks, 0, "internal links or fragments are broken");
assert.equal(trailingSlashIssues, 0, "internal page links must use trailing slashes");
const orphans = [...incoming].filter(([route, count]) => route !== "/" && count === 0);
assert.deepEqual(orphans, [], "indexable pages must have at least one incoming internal link");

console.log(
  `QA passed: ${pages.size} indexable pages, ${sitemapUrls.length} sitemap URLs, ` +
  "unique metadata, self canonicals, one H1 each, linked routes and valid internal anchors."
);
