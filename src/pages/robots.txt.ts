import type { APIRoute } from 'astro';
import { absolute, href } from '../lib/paths';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('SITE_URL is not set');
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absolute(href('sitemap.xml'), site)}\n`);
};
