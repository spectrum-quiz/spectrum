import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { CategorySection, categorySections } from '../../songbook/category';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';
import { CategorySummary } from '../category-summary';

/**
 * The largest number of categories that are displayed as large boxes. If there are more, the boxes
 * are smaller, so that people do not have to scroll as much.
 */
const largestRoomyCount = 9;

/**
 * The names of the sections as the players read them.
 */
const headings: Record<CategorySection, string> = {
  decades: 'Decades',
  genres: 'Genres',
  specials: 'Specials',
};

/**
 * All categories of the same section.
 */
interface CategoryGroup {
  /**
   * What the songs of each category have in common.
   */
  readonly section: CategorySection;

  /**
   * The name of the section as the players read it.
   */
  readonly heading: string;

  /**
   * The categories in the form in which they are displayed. No two categories share a name, so the
   * name also identifies the category.
   */
  readonly choices: readonly Choice[];
}

/**
 * Shows all categories as boxes, one group for the decades, one for the genres and one for the
 * specials. On the phones the boxes are buttons, so that the player who has the turn can choose
 * one. The host screen only displays them for everybody to see. Categories that cannot be chosen
 * right now are greyed out.
 */
@Component({
  selector: 'app-category-picker',
  imports: [ChoiceList],
  templateUrl: './category-picker.html',
  styleUrl: './category-picker.scss',
})
export class CategoryPicker {
  /**
   * The categories to choose from.
   */
  readonly categories = input.required<readonly CategorySummary[]>();

  /**
   * Whether the categories can only be looked at but not chosen.
   */
  readonly displayOnly = input(false, { transform: booleanAttribute });

  /**
   * Hands over the name of the category somebody has chosen.
   */
  readonly chosen = output<string>();

  /**
   * The sections that contain at least one category. Many songbooks that people write themselves do
   * not use all of them.
   */
  protected readonly groups = computed<readonly CategoryGroup[]>(() =>
    categorySections
      .map((section) => ({
        section,
        heading: headings[section],
        choices: this.categories()
          .filter((category) => category.section === section)
          .map((category) => ({
            id: category.name,
            label: category.name,
            detail: this.describe(category),
            isAvailable: category.isAvailable,
          })),
      }))
      .filter(({ choices }) => choices.length > 0),
  );

  /**
   * Whether the boxes have to be small to save space.
   */
  protected readonly isCompact = computed(
    () => this.groups().length > 1 || this.categories().length > largestRoomyCount,
  );

  /**
   * CSS classes that place the sections next to each other if there is enough space, and below each
   * other otherwise. The decades have short names, so they need less space than the others.
   */
  protected readonly layout = computed(() => {
    const [first, ...others] = this.groups();
    if (others.length === 0) {
      return '';
    }
    const isNarrow = first.section === 'decades';
    const columns =
      others.length === 1
        ? isNarrow
          ? '@min-[40rem]:grid-cols-[1fr_4fr]'
          : '@min-[40rem]:grid-cols-2'
        : '@min-[40rem]:grid-cols-[1fr_2fr_2fr]';
    return `mx-auto grid max-w-4xl gap-6 ${columns}`;
  });

  /**
   * Puts into words what is left of a category.
   *
   * @param category The category to describe.
   * @returns For example "3 songs", or why the category cannot be chosen.
   */
  private describe({ songsLeft, isAvailable }: CategorySummary): string {
    if (songsLeft === 0) {
      return 'Used up';
    }
    if (!isAvailable) {
      return 'Already played';
    }
    return songsLeft === 1 ? '1 song' : `${songsLeft} songs`;
  }
}
