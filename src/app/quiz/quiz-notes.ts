import { Song } from '../songbook/song';
import { AnswerNotes } from './answer-notes';
import { HouseRules } from './house-rules';
import type { QuizPhase } from './quiz';
import { ScoreNotes } from './scoreboard-notes';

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
   * The video ids of all songs that have already been played. Everything else about the songs is in
   * the songbook, which is written down separately.
   */
  readonly playedVideoIds: readonly string[];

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
   * The answers to the current song in the order in which they were given.
   */
  readonly answers: readonly AnswerNotes[];

  /**
   * The points of everybody who takes part.
   */
  readonly scores: readonly ScoreNotes[];
}
