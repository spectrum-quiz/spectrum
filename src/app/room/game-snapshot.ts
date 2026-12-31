import { CategorySummary } from '../quiz/category-summary';
import { NextStep, QuizPhase } from '../quiz/quiz';
import { Verdict } from '../quiz/verdict';
import { Song } from '../songbook/song';

/**
 * The few facts about a team that the phones need to know.
 */
export interface TeamSummary {
  /**
   * Unique text that identifies the team. It stays the same when the team is renamed.
   */
  readonly id: string;

  /**
   * Name to show on the screen.
   */
  readonly name: string;
}

/**
 * The few facts about a player that other people's phones need to know.
 */
export interface PlayerSummary {
  /**
   * Unique text that identifies the player. A phone compares it with its own to find out "is this
   * me?".
   */
  readonly id: string;

  /**
   * Name to show on the screen.
   */
  readonly name: string;

  /**
   * The `id` of the team the player belongs to. It is `null` if they play alone or have not chosen
   * a team yet.
   */
  readonly teamId: string | null;

  /**
   * All points the player has collected in this game. Zero before the game has started.
   */
  readonly points: number;
}

/**
 * A photo of the game at one moment.
 *
 * The host screen is the only device that really knows the game. Whenever something changes it
 * takes a new photo and sends it to all phones, which simply display what they see. A phone that
 * joins late or loses its connection therefore only needs the latest photo to be up to date again.
 */
export interface GameSnapshot {
  /**
   * What is currently going on. `lobby` means that the game has not started yet.
   */
  readonly phase: 'lobby' | QuizPhase;

  /**
   * The teams the players can choose from. Empty if everybody plays alone.
   */
  readonly teams: readonly TeamSummary[];

  /**
   * Everybody whose phone can be reached right now.
   */
  readonly players: readonly PlayerSummary[];

  /**
   * The player who leads the game: they reveal the answer, give points and start the next song. It
   * is `null` if there are no players.
   */
  readonly leader: PlayerSummary | null;

  /**
   * The player who chooses the next category, or `null` before the game has started.
   */
  readonly currentPlayer: PlayerSummary | null;

  /**
   * The player who pressed the buzzer first, or `null` if nobody has pressed it in this round.
   */
  readonly answeringPlayer: PlayerSummary | null;

  /**
   * What the game leader has decided about the answer, or `null` if there is no decision yet.
   */
  readonly verdict: Verdict | null;

  /**
   * Seconds the answering player has left. Zero while nobody is answering.
   */
  readonly secondsLeft: number;

  /**
   * Seconds a player gets for the answer in total. The countdown on the phone is completely filled
   * at this value. Zero before the game has started.
   */
  readonly answerSeconds: number;

  /**
   * All categories of the game, including those that cannot be chosen right now.
   */
  readonly categories: readonly CategorySummary[];

  /**
   * What happens after the current song. Only meaningful while the answer is revealed.
   */
  readonly nextStep: NextStep;

  /**
   * The song of the round, but only once the answer has been revealed. Before that it is `null`, so
   * that nobody can cheat by inspecting the data their phone receives.
   */
  readonly revealedSong: Song | null;
}
