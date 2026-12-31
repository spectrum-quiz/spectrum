import { TeamSheetNotes } from './team-sheet-notes';

/**
 * What has to be written down about a player to restore their seat later.
 */
export interface PlayerNotes {
  /**
   * Unique text that identifies the player.
   */
  readonly id: string;

  /**
   * Name of the player.
   */
  readonly name: string;

  /**
   * The `id` of the player's team, or `null` if they do not have one.
   */
  readonly teamId: string | null;
}

/**
 * What has to be written down about all players and their turns to restore them later.
 */
export interface PlayerCircleNotes {
  /**
   * Everybody who ever joined, in the order in which they sat down.
   */
  readonly players: readonly PlayerNotes[];

  /**
   * The `id` of everybody who has had the turn so far. The most recent turn comes last.
   */
  readonly turns: readonly string[];

  /**
   * The `id` of the player the host has appointed as the game leader, or `null` if there is none.
   */
  readonly appointedLeaderId: string | null;

  /**
   * The teams the players can choose from.
   */
  readonly teams: TeamSheetNotes;
}
