import type { APIRoute } from 'astro';
import { absolute, pagePath, type Locale, type PageKey } from '../lib/paths';
import { projectIds } from '../projects';

const pages: PageKey[] = ['home', ...projectIds.map((id) => `projects/${id}` as const), 'privacy'];
const locales: Locale[] = ['en', 'uk'];

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('SITE_URL is not set');
  const urls = pages.flatMap((page) =>
    locales.map((locale) => {
      const alternates = locales
        .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${absolute(pagePath(page, l), site)}"/>`)
        .join('');
      return `<url><loc>${absolute(pagePath(page, locale), site)}</loc>${alternates}</url>`;
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>\n`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
