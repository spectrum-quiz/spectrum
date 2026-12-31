/**
 * What the game leader decides about an answer:
 *
 * - `right`: the player knew both the artist and the name of the song.
 * - `half-right`: the player knew only one of them.
 * - `wrong`: the player knew neither of them.
 */
export type Verdict = 'right' | 'half-right' | 'wrong';

/**
 * How many points a player gets for each verdict.
 */
export const pointsPerVerdict: Readonly<Record<Verdict, number>> = {
  right: 2,
  'half-right': 1,
  wrong: 0,
};

/**
 * Checks whether something is one of the possible verdicts.
 *
 * @param value Whatever should be checked.
 * @returns `true` if it is a verdict.
 */
export function isVerdict(value: unknown): value is Verdict {
  return typeof value === 'string' && Object.hasOwn(pointsPerVerdict, value);
}
