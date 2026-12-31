/**
 * Puts a number of points into words.
 *
 * @param points The number of points.
 * @returns For example "1 point" or "2 points".
 */
export function describePoints(points: number): string {
  return points === 1 ? '1 point' : `${points} points`;
}
