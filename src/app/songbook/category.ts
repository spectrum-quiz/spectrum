import { Song } from './song';

/**
 * A named group of songs that belong together, for example "Hits of the 80s". Players pick one each
 * round.
 */
export interface Category {
  /**
   * Text shown to the players. No two categories in the same songbook share a name.
   */
  readonly name: string;

  /**
   * All songs that can be played when somebody picks this category. There is always at least one.
   */
  readonly songs: readonly Song[];
}
