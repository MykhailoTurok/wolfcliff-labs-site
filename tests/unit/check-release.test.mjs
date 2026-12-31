import { describe, expect, it } from 'vitest';
import { findBrokenLinks, findProblems, findWrongCanonical, visibleText } from '../../scripts/check-release.mjs';

const email = 'hello@wolfclifflabs.com';

describe('findProblems', () => {
  it('passes a clean page', () => {
    expect(findProblems(`<p>We are a team.</p><a href="mailto:${email}">${email}</a>`, email)).toEqual([]);
  });
  it.each([
    ['<p>[вписати]</p>'], ['<p>TODO</p>'], ['<p>ТОВ «Вовк»</p>'], ['<p>Our company</p>'], ['<p>Wolfcliff®</p>'],
    ['<p>Уже в Google Play</p>'], ['<a href="#">x</a>'], ['<p>me@gmail.com</p>'], ['<p>+380501234567</p>'], ['<p>http://localhost</p>'],
  ])('catches %s', (html) => expect(findProblems(html, email).length).toBeGreaterThan(0));
  it('lets ordinary words through', () => {
    expect(findProblems('<p>товариство, готовий продукт, компаній і стартапів</p>', email)).toEqual([]);
  });
  it('does not read code as text', () => expect(visibleText('<style>a[b]{}</style><p>ok</p>').trim()).toBe('ok'));
});

describe('findBrokenLinks', () => {
  it('finds a missing anchor, a missing file and a link outside the base', async () => {
    const html = '<a href="#none">1</a><a href="/site/none/">2</a><a href="/uk/">3</a><a href="https://a.b/">4</a>';
    expect(await findBrokenLinks(html, 'dist', '/site/')).toHaveLength(3);
  });
});

describe('findWrongCanonical', () => {
  const page = (url) => `<link rel="canonical" href="${url}">`;
  it('accepts the place the build is made for', () => expect(findWrongCanonical(page('https://a.b/x/uk/'), 'https://a.b', '/x/')).toBeUndefined());
  it('catches another host', () => expect(findWrongCanonical(page('https://c.d/x/'), 'https://a.b', '/x/')).toBe('https://c.d/x/'));
  it('catches another folder', () => expect(findWrongCanonical(page('https://a.b/uk/'), 'https://a.b', '/x/')).toBe('https://a.b/uk/'));
  it('passes a page without the tag', () => expect(findWrongCanonical('<p>404</p>', 'https://a.b', '/')).toBeUndefined());
});
