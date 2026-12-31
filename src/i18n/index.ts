import type { Locale } from '../lib/paths';
import { en, type Dictionary } from './en';
import { uk } from './uk';

export { slogans } from './en';
export type { Dictionary } from './en';

const dictionaries: Record<Locale, Dictionary> = { en, uk };
export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

/** The visitor's own time zone must not move the date, hence UTC. */
export const formatDate = (iso: string, locale: Locale): string =>
  new Intl.DateTimeFormat(locale === 'uk' ? 'uk-UA' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso));
