// Fails when a finished build holds something that must not go public. Usage: node scripts/check-release.mjs [dir]
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const banned = [
  [/example\.com|localhost|127\.0\.0\.1/i, 'a test address'],
  [/\bTODO\b|\bTBD\b|lorem ipsum|\[вписати\]/i, 'an unfinished text'],
  [/ТОВ(?![а-яіїєґ])|\bLLC\b|\bInc\.|®/, 'a legal form or ® that does not exist yet'],
  [/наша компанія|українська компанія|our company|Ukrainian company/i, '"company" said about the team'],
  [/App Store|Google Play|завантажте|\bdownload\b/i, 'an invitation to download MedBase'],
];
const decode = (s) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&nbsp;', ' ');
export const visibleText = (html) =>
  decode(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

/** All problems of one page. `email` is the only address allowed on it. */
export function findProblems(html, email) {
  const text = visibleText(html);
  const problems = banned.filter(([re]) => re.test(text)).map(([re, what]) => `${what}: "${re.exec(text)?.[0]}"`);
  if (/\[[^\]]*\]/.test(text)) problems.push(`square brackets in the text: ${/\[[^\]]*\]/.exec(text)?.[0]}`);
  if (/href="#"/.test(html)) problems.push('an empty link');
  for (const [found] of decode(html).matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g)) {
    if (found !== email) problems.push(`an address that is not in the config: ${found}`);
  }
  if (/(?:\+380|\b0)\d{9}\b/.test(text)) problems.push('a phone number');
  if (/gh[pousr]_\w{20,}|AKIA[0-9A-Z]{16}|-----BEGIN/.test(html)) problems.push('something that looks like a key');
  return problems;
}

/** Internal links and files a page points to that the build does not have. */
export async function findBrokenLinks(html, dir, base) {
  const broken = [];
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = decode(raw);
    if (/^(https?:|mailto:|data:)/.test(url)) continue;
    if (url.startsWith('#')) {
      if (!ids.has(url.slice(1))) broken.push(url);
      continue;
    }
    const [file = '', hash] = url.split('#');
    if (!file.startsWith(base)) {
      broken.push(`${url} (outside ${base})`);
      continue;
    }
    const target = path.join(dir, file.slice(base.length), file.endsWith('/') ? 'index.html' : '');
    if (!(await stat(target).then((s) => s.isFile(), () => false))) broken.push(url);
    else if (hash && !(await readFile(target, 'utf8')).includes(`id="${hash}"`)) broken.push(url);
  }
  return broken;
}

/** Canonical addresses must lead to the place the build is made for. */
export function findWrongCanonical(html, site, base) {
  const url = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  return url && !url.startsWith(new URL(base, site).href) ? url : undefined;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = process.argv[2] ?? 'dist';
  const base = process.env.BASE_PATH ?? '/wolfcliff-labs-site/';
  const site = process.env.SITE_URL ?? 'https://mykhailoturok.github.io';
  const email = /email: '([^']+)'/.exec(await readFile('src/config.ts', 'utf8'))?.[1];
  let failed = !email;
  if (!email) console.error('src/config.ts: no contact address');
  const pages = (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.html'));
  for (const page of pages) {
    const html = await readFile(path.join(dir, page), 'utf8');
    const problems = findProblems(html, email);
    for (const link of await findBrokenLinks(html, dir, base)) problems.push(`a broken link: ${link}`);
    const wrong = findWrongCanonical(html, site, base);
    if (wrong) problems.push(`canonical address of another place: ${wrong}`);
    for (const problem of problems) console.error(`${page}: ${problem}`);
    failed ||= problems.length > 0;
  }
  if (pages.length < 5) {
    console.error(`${dir}: expected at least 5 pages, found ${pages.length}`);
    failed = true;
  }
  console.log(failed ? 'check-release: failed' : `check-release: ${pages.length} pages are fine`);
  process.exit(failed ? 1 : 0);
}
