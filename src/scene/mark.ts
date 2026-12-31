import type { Point } from './peaks';

export interface MarkPiece {
  points: string;
  fill: string;
  stroke: string | undefined;
}

/** Reads the facets of the logo mark straight from the brand file, so the scene cannot drift from it. */
export function parseMark(svg: string): MarkPiece[] {
  const pieces = [...svg.matchAll(/<polygon ([^>]+?)\/?>/g)].map(([, attrs = '']) => {
    const attr = (name: string): string | undefined =>
      new RegExp(`(?:^|\\s)${name}="([^"]+)"`).exec(attrs)?.[1];
    const points = attr('points');
    const fill = attr('fill');
    if (!points || !fill) throw new Error('logo mark: a facet has no points or fill');
    return { points, fill, stroke: attr('stroke') };
  });
  if (pieces.length !== MARK_ROLES.length) {
    throw new Error(`logo mark: expected ${MARK_ROLES.length} facets, found ${pieces.length}`);
  }
  return pieces;
}

/** What each facet of the file is, in file order. */
export const MARK_ROLES = [
  'peak-right',
  'peak-left',
  'muzzle-right',
  'muzzle-left',
  'snow-left',
  'snow-right',
  'eye-left',
  'eye-right',
  'nose',
] as const;

/** The file draws the mark in this window of its own coordinates. */
export const MARK_ORIGIN: Point = [21, 16];
export const MARK_SIZE = { width: 198, height: 196 } as const;
