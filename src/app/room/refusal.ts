/**
 * What the host screen answers if it does not let a player into the room. Everybody else gets a
 * `GameSnapshot` instead.
 */
export interface Refusal {
  /**
   * Why the player may not come in. So far, there is only one reason: somebody in the room already
   * uses the same name.
   */
  readonly refusal: 'name-taken';
}
