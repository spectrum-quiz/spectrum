/**
 * What has to be written down about a team to restore it later.
 */
export interface TeamNotes {
  /**
   * Unique text that identifies the team.
   */
  readonly id: string;

  /**
   * Name of the team as long as the host has not typed in another one.
   */
  readonly defaultName: string;

  /**
   * The name the host has typed in. Empty if there is none.
   */
  readonly customName: string;
}

/**
 * What has to be written down about the list of teams to restore it later.
 */
export interface TeamSheetNotes {
  /**
   * How many teams have ever been on the list, including removed ones.
   */
  readonly entryCount: number;

  /**
   * All teams in the order of the list.
   */
  readonly teams: readonly TeamNotes[];
}
