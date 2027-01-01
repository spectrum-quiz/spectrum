import { Verdict } from './verdict';

/**
 * What has to be written down about an answer to remember it later.
 */
export interface AnswerNotes {
  /**
   * The `id` of the player who has answered.
   */
  readonly playerId: string;

  /**
   * What the game leader has decided about the answer, or `null` if there is no decision yet.
   */
  readonly verdict: Verdict | null;
}
