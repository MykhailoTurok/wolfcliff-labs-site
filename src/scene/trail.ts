import type { Point } from './peaks';

/** The climb in the "how we work" picture: a switchback path with a camp for every step. */
export const TRAIL: Point[] = [
  [70, 588], [196, 540], [318, 556], [404, 470], [282, 424], [226, 360], [336, 322], [404, 262], [330, 214], [322, 108],
];
/** Which corners of the path carry a camp. */
export const CAMPS = [1, 3, 5, 7, 9] as const;

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Share of the path walked when each camp is reached, 0 to 1. */
export function campShares(trail: readonly Point[], camps: readonly number[]): number[] {
  const walked = trail.reduce<number[]>((sum, point, i) => {
    const previous = trail[i - 1];
    sum.push(previous ? (sum[i - 1] ?? 0) + distance(previous, point) : 0);
    return sum;
  }, []);
  const total = walked.at(-1) ?? 0;
  return camps.map((camp) => (total ? (walked[camp] ?? 0) / total : 0));
}
