/**
 * What has to be written down about the points of a player to restore them later.
 */
export interface ScoreNotes {
  /**
   * The `id` of the player.
   */
  readonly playerId: string;

  /**
   * All points of the player taken together.
   */
  readonly points: number;
}
