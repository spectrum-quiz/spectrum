/**
 * The first year that belongs to a decade of its own. There are not many older songs in a typical
 * songbook, so they would only end up in categories that are almost empty.
 */
const firstYear = 1980;

/**
 * Finds out in which decade a song came out.
 *
 * @param year The year of the song, for example 1985, or `undefined` if nobody knows it.
 * @returns The name of the decade, for example "80s" or "2010s". It is `null` if the year is
 *   unknown or before 1980.
 */
export function nameDecade(year: number | undefined): string | null {
  if (year === undefined || year < firstYear) {
    return null;
  }

  const firstYearOfDecade = year - (year % 10);
  return firstYearOfDecade < 2000 ? `${firstYearOfDecade % 100}s` : `${firstYearOfDecade}s`;
}
