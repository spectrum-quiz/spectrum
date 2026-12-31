import { Category } from '../songbook/category';
import { Song } from '../songbook/song';
import { HouseRules } from './house-rules';
import type { QuizPhase } from './quiz';
import { ScoreNotes } from './scoreboard-notes';
import { Verdict } from './verdict';

/**
 * What has to be written down about a running game to continue it later. The players are not part
 * of it, because they stay when a new game is started.
 */
export interface QuizNotes {
  /**
   * What the group has agreed on for this game.
   */
  readonly rules: HouseRules;

  /**
   * The number of rounds in this game.
   */
  readonly roundCount: number;

  /**
   * How many rounds are over.
   */
  readonly completedRounds: number;

  /**
   * All categories, but only with those songs that have not been played yet.
   */
  readonly decks: readonly Category[];

  /**
   * Names of the categories that cannot be chosen again before all others have been chosen, too.
   */
  readonly chosenCategories: readonly string[];

  /**
   * The step the current round is in.
   */
  readonly phase: QuizPhase;

  /**
   * The song of the current round, or `null` before the first category was chosen.
   */
  readonly song: Song | null;

  /**
   * Name of the category the current song was drawn from. Empty before the first category was
   * chosen.
   */
  readonly categoryName: string;

  /**
   * How many songs have been played since the category was chosen, including the current one.
   */
  readonly songNumber: number;

  /**
   * The `id` of the player who pressed the buzzer, or `null` if nobody has pressed it.
   */
  readonly answeringPlayerId: string | null;

  /**
   * What the game leader has decided about the answer, or `null` if there is no decision yet.
   */
  readonly verdict: Verdict | null;

  /**
   * The points of everybody who takes part.
   */
  readonly scores: readonly ScoreNotes[];
}
