import { projectIds, projects } from '../../src/projects';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { en } from '../../src/i18n/en';
import { uk } from '../../src/i18n/uk';
import { formatDate } from '../../src/i18n';
import { joinBase } from '../../src/lib/paths';
import { MARK_ROLES, parseMark } from '../../src/scene/mark';
import { peak, range, toPoints } from '../../src/scene/peaks';
import { CAMPS, campShares, TRAIL } from '../../src/scene/trail';
import { progress } from '../../src/scripts/scrub';

describe('joinBase', () => {
  it.each([
    ['/', '', '/'],
    ['/site/', 'uk/', '/site/uk/'],
    ['/site', 'uk/', '/site/uk/'],
    ['/', '/fonts/a.woff2', '/fonts/a.woff2'],
  ])('%s + %s', (base, path, result) => expect(joinBase(base, path)).toBe(result));
});

describe('scroll progress', () => {
  it('runs from 0 to 1 while a tall scene is held', () => {
    expect(progress(0, 2600, 1000, 'contain')).toBe(0);
    expect(progress(-800, 2600, 1000, 'contain')).toBe(0.5);
    expect(progress(-1600, 2600, 1000, 'contain')).toBe(1);
  });
  it('covers the way from the bottom edge to the top edge', () => {
    expect(progress(1000, 500, 1000, 'cover')).toBe(0);
    expect(progress(250, 500, 1000, 'cover')).toBe(0.5);
    expect(progress(-500, 500, 1000, 'cover')).toBe(1);
  });
  it('never leaves 0 to 1', () => {
    expect(progress(5000, 2600, 1000, 'contain')).toBe(0);
    expect(progress(-9000, 2600, 1000, 'cover')).toBe(1);
  });
  it('has no division by zero when a scene is as tall as the screen', () => {
    expect(progress(10, 1000, 1000, 'contain')).toBe(0);
    expect(progress(0, 1000, 1000, 'contain')).toBe(1);
  });
});

describe('mountains', () => {
  it('has four facets that all meet at the summit', () => {
    const facets = peak({ x: 100, y: 50, left: 80, right: 60, base: 300 });
    expect(facets.map((f) => f.face)).toEqual(['lit', 'shade', 'snowLit', 'snowShade']);
    for (const f of facets) expect(f.points[0]).toEqual([100, 50]);
  });
  it('keeps every point of the range between the summit and the foot', () => {
    for (const spec of Object.values(range).flat())
      for (const [, y] of peak(spec).flatMap((f) => f.points)) {
        expect(y).toBeGreaterThanOrEqual(spec.y);
        expect(y).toBeLessThanOrEqual(spec.base);
      }
  });
  it('writes points for SVG', () => expect(toPoints([[1, 2.345], [3, 4]])).toBe('1,2.3 3,4'));
});

describe('trail', () => {
  it('reaches the camps in order and ends at the last one', () => {
    const shares = campShares(TRAIL, CAMPS);
    expect(shares).toEqual([...shares].sort((a, b) => a - b));
    expect(shares.at(-1)).toBe(1);
    expect(shares).toHaveLength(en.process.steps.length);
  });
  it('survives an empty trail', () => expect(campShares([], [0])).toEqual([0]));
});

describe('logo mark', () => {
  it.each(['light', 'dark'])('reads every facet of the %s file', (theme) => {
    const svg = readFileSync(new URL(`../../src/brand/mark-${theme}.svg`, import.meta.url), 'utf8');
    const pieces = parseMark(svg);
    expect(pieces).toHaveLength(MARK_ROLES.length);
    for (const piece of pieces) expect(svg).toContain(`points="${piece.points}" fill="${piece.fill}"`);
  });
  it('refuses a file with other facets', () => {
    expect(() => parseMark('<svg><polygon points="0,0" fill="#000"/></svg>')).toThrow(/expected 9/);
  });
});

describe('texts', () => {
  const flat = (value: unknown): string[] =>
    typeof value === 'string' ? [value] : Object.values(value as object).flatMap(flat);
  it('has no empty text and the same number of them in both languages', () => {
    expect(flat(uk)).toHaveLength(flat(en).length);
    for (const text of [...flat(uk), ...flat(en)]) expect(text.trim()).not.toBe('');
  });
  it('keeps the approved MedBase disclaimer word for word', () => {
    expect(uk.work.medbase.note).toBe('MedBase зберігає ваші документи, але не ставить діагнозів і не замінює лікаря.');
    expect(en.work.medbase.note).toBe('MedBase stores your documents. It does not diagnose and does not replace a doctor.');
  });
  it('describes every picture and every feature of a project', () => {
    for (const [locale, t] of [['uk', uk], ['en', en]] as const) {
      for (const id of projectIds) {
        expect(t.work[id].shots, `${id} ${locale}`).toHaveLength(projects[id].shots(locale).length);
        expect(projects[id].icons).toHaveLength(t.work[id].features.length);
      }
    }
  });
  it('writes the date in the language of the page', () => {
    expect(formatDate('2026-12-31', 'en')).toBe('December 31, 2026');
    expect(formatDate('2026-12-31', 'uk')).toMatch(/^31 грудня 2026/);
  });
});
