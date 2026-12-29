import type { APIRoute } from 'astro';

export const prerender = true;

const pageFiles = Object.keys(import.meta.glob('./*.astro'))
  .filter((path) => !path.endsWith('/404.astro'))
  .sort();

export const GET: APIRoute = ({ site }) => {
  if (!site) {
    throw new Error('Astro.site must be configured to generate the sitemap.');
  }

  const urls = pageFiles.map((path) => {
    const slug = path.slice(2, -'.astro'.length);
    const route = slug === 'index' ? '/' : `/${slug}/`;
    const location = new URL(route, site).href;
    return `  <url><loc>${location.replaceAll('&', '&amp;')}</loc></url>`;
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
