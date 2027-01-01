import { Player } from './player';
import { Verdict } from './verdict';

/**
 * What one player has answered to the current song, and what it is worth.
 */
export interface GivenAnswer {
  /**
   * The person who has answered.
   */
  readonly player: Player;

  /**
   * What the game leader has decided about the answer, or `null` if there is no decision yet.
   */
  readonly verdict: Verdict | null;

  /**
   * Whether the player can get points at all. A stolen answer is worth nothing if the first one was
   * already completely right.
   */
  readonly canScore: boolean;

  /**
   * The points the player gets for the answer. It is `null` as long as the game leader has to
   * decide.
   */
  readonly points: number | null;
}
