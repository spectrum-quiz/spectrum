import { CategorySection } from '../songbook/category';

/**
 * The few facts about a category that are needed to offer it as a choice.
 */
export interface CategorySummary {
  /**
   * Name to show on the screen. It also identifies the category, because names are unique.
   */
  readonly name: string;

  /**
   * What the songs have in common. Categories of the same section are displayed together.
   */
  readonly section: CategorySection;

  /**
   * Number of songs that have not been played yet.
   */
  readonly songsLeft: number;

  /**
   * Whether the category can be chosen next. This is not the case if it has no songs left, or if it
   * was already chosen and others are still waiting.
   */
  readonly isAvailable: boolean;
}
