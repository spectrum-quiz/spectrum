import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, computed, input, output } from '@angular/core';

/**
 * One of several things people can choose from.
 */
export interface Choice {
  /**
   * Unique text that identifies the choice within its list.
   */
  readonly id: string;

  /**
   * Large text that names the choice.
   */
  readonly label: string;

  /**
   * Small text with additional information.
   */
  readonly detail: string;

  /**
   * Whether the choice can be selected. It is greyed out otherwise.
   */
  readonly isAvailable: boolean;
}

/**
 * Shows several choices as large boxes that are easy to hit with a finger. The number of boxes in a
 * row depends on the space the list is given, not on the size of the screen.
 */
@Component({
  selector: 'sp-choice-list',
  imports: [NgTemplateOutlet],
  templateUrl: './choice-list.html',
  styleUrl: './choice-list.scss',
})
export class ChoiceList {
  /**
   * The choices to show.
   */
  readonly choices = input.required<readonly Choice[]>();

  /**
   * The `id` of the choice that is highlighted because it is the current one. Leave it out if
   * choosing something triggers an action right away, so that there is no current choice.
   */
  readonly selectedId = input<string | null>();

  /**
   * Whether the choices can only be looked at but not selected.
   */
  readonly displayOnly = input(false, { transform: booleanAttribute });

  /**
   * Whether the small text is displayed below the large one instead of next to it. This suits
   * longer texts.
   */
  readonly stacked = input(false, { transform: booleanAttribute });

  /**
   * Whether the boxes are as small as possible, which suits many choices with short names.
   */
  readonly compact = input(false, { transform: booleanAttribute });

  /**
   * Hands over the `id` of the choice somebody has selected.
   */
  readonly chosen = output<string>();

  /**
   * The width of a compact box in the CSS unit `rem`. The longest word of all labels decides, so
   * that no word has to be broken.
   */
  private readonly smallestWidth = computed(() => {
    const words = this.choices().flatMap(({ label }) => label.split(' '));
    const longestWord = Math.max(0, ...words.map((word) => word.length));
    return Math.max(7, 1.5 + longestWord * 0.55);
  });

  /**
   * How many boxes are next to each other, as a CSS value. Compact lists have as many columns as
   * fit. Otherwise, the classes of the boxes decide.
   */
  protected readonly columns = computed(() =>
    this.compact() ? `repeat(auto-fill, minmax(min(100%, ${this.smallestWidth()}rem), 1fr))` : null,
  );

  /**
   * CSS classes for the height of a box and the space around its text.
   */
  protected readonly boxSize = computed(() =>
    this.compact() ? 'min-h-15 px-3 py-1.5' : 'min-h-18 px-5 py-4 @4xl:min-h-28',
  );
}
