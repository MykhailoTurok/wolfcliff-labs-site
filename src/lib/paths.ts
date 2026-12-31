import type { ProjectId } from '../projects';

export type Locale = 'en' | 'uk';
export type PageKey = 'home' | 'privacy' | `projects/${ProjectId}`;

/** Joins a path to the base, whatever slashes either side has. */
export const joinBase = (base: string, path = ''): string =>
  `/${[base, path].join('/')}`.replace(/\/{2,}/g, '/');

/** The one place that turns an internal path into a link, for any BASE_PATH. */
export const href = (path = ''): string => joinBase(import.meta.env.BASE_URL, path);

export const pagePath = (page: PageKey, locale: Locale): string =>
  href(`${locale === 'uk' ? 'uk/' : ''}${page === 'home' ? '' : `${page}/`}`);

export const absolute = (path: string, site: URL): string => new URL(path, site).href;
