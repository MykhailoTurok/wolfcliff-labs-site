/** Faceted mountains in the manner of the brand art: a lit face, a shaded face, a snow cap. */
export type Point = readonly [number, number];
export type Face = 'lit' | 'shade' | 'snowLit' | 'snowShade';
export interface Facet {
  face: Face;
  points: Point[];
}
export interface PeakSpec {
  /** Summit. */
  x: number;
  y: number;
  /** Half-widths of the foot on each side. */
  left: number;
  right: number;
  /** Where the foot stands. */
  base: number;
  /** Share of the height that is under snow. */
  snow?: number;
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const at = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

export function peak({ x, y, left, right, base, snow = 0.24 }: PeakSpec): Facet[] {
  const h = base - y;
  const top: Point = [x, y];
  const footL: Point = [x - left, base];
  const footR: Point = [x + right, base];
  // The ridge between the faces is a broken line, so a mountain never reads as a plain triangle.
  const ridge: Point[] = [top, [x - left * 0.05, y + h * 0.46], [x + right * 0.12, base]];
  const [r0, r1] = [ridge[0]!, ridge[1]!];

  const jag = (foot: Point, dips: number[]): Point[] =>
    dips.map((d, i) => {
      const across = (i + 1) / (dips.length + 1);
      const edge = at(top, foot, snow * d);
      const mid = at(r0, r1, (snow * d) / 0.46);
      return at(edge, mid, across);
    });

  return [
    { face: 'lit', points: [top, footL, ridge[2]!, r1] },
    { face: 'shade', points: [top, footR, ridge[2]!, r1] },
    {
      face: 'snowLit',
      points: [top, at(top, footL, snow), ...jag(footL, [0.78, 1.16]), at(r0, r1, (snow * 0.84) / 0.46)],
    },
    {
      face: 'snowShade',
      points: [top, at(top, footR, snow * 0.8), ...jag(footR, [0.98, 0.62]), at(r0, r1, (snow * 0.84) / 0.46)],
    },
  ];
}

export const toPoints = (points: readonly Point[]): string =>
  points.map(([px, py]) => `${+px.toFixed(1)},${+py.toFixed(1)}`).join(' ');

export type Depth = 'far' | 'mid' | 'near';

/** The artboard is taller than the drawing: the foot runs on so that no gap opens in motion. */
export const VIEW = { width: 1920, height: 900 } as const;

const BASE = 1150;
export const range: Record<Depth, PeakSpec[]> = {
  far: [
    { x: 240, y: 232, left: 560, right: 560, base: BASE },
    { x: 820, y: 150, left: 540, right: 620, base: BASE, snow: 0.2 },
    { x: 1150, y: 214, left: 460, right: 480, base: BASE },
    { x: 1700, y: 176, left: 540, right: 560, base: BASE, snow: 0.22 },
  ],
  mid: [
    { x: 500, y: 330, left: 480, right: 560, base: BASE },
    { x: 1330, y: 372, left: 470, right: 430, base: BASE, snow: 0.2 },
    { x: 1860, y: 296, left: 520, right: 520, base: BASE },
  ],
  near: [
    { x: 1010, y: 176, left: 430, right: 470, base: BASE, snow: 0.27 },
    { x: 1590, y: 392, left: 460, right: 480, base: BASE, snow: 0.2 },
    { x: 110, y: 424, left: 470, right: 520, base: BASE, snow: 0.2 },
  ],
};
