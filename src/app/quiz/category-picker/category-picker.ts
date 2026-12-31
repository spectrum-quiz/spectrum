import { Component, booleanAttribute, computed, input, output } from '@angular/core';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';
import { CategorySummary } from '../category-summary';

/**
 * Shows all categories as large boxes. On the phones they are buttons, so that the player who has
 * the turn can choose one. The host screen only displays them for everybody to see. Categories that
 * cannot be chosen right now are greyed out.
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
   * The categories in the form in which they are displayed. No two categories share a name, so the
   * name also identifies the category.
   */
  protected readonly choices = computed<readonly Choice[]>(() =>
    this.categories().map((category) => ({
      id: category.name,
      label: category.name,
      detail: this.describe(category),
      isAvailable: category.isAvailable,
    })),
  );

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
