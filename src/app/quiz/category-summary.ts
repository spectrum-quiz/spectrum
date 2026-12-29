/**
 * The few facts about a category that are needed to offer it as a choice.
 */
export interface CategorySummary {
  /**
   * Name to show on the screen. It also identifies the category, because names are unique.
   */
  readonly name: string;

  /**
   * Number of songs that have not been played yet. A category with zero songs can no longer be
   * chosen.
   */
  readonly songsLeft: number;
}
