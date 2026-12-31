/**
 * One line of a ranking. It says how well a player or a team is doing compared to the others.
 */
export interface Standing {
  /**
   * Unique text that identifies the player or the team.
   */
  readonly id: string;

  /**
   * Name of the player or the team.
   */
  readonly name: string;

  /**
   * All points of this game taken together.
   */
  readonly points: number;

  /**
   * The place in the ranking. The best one has the number one. Whoever has equally many points
   * shares a place, and the places after it are left out, for example 1, 1, 3.
   */
  readonly place: number;
}
