import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, computed, input, output } from '@angular/core';

/**
 * The largest number of choices that are displayed as large boxes. If there are more, the boxes are
 * smaller, so that people do not have to scroll as much.
 */
const largestRoomyCount = 9;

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
 * row depends on the space the list is given, not on the size of the screen. Many choices are
 * displayed in smaller boxes.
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
   * Hands over the `id` of the choice somebody has selected.
   */
  readonly chosen = output<string>();

  /**
   * Whether there are so many choices that the boxes have to be smaller.
   */
  protected readonly isCrowded = computed(() => this.choices().length > largestRoomyCount);

  /**
   * CSS classes for the width of a box, which decides how many of them fit into a row.
   */
  protected readonly boxWidth = computed(() =>
    this.isCrowded()
      ? 'w-[calc(50%-0.3125rem)] @xl:w-[calc(33.333%-0.5rem)] @min-[39rem]:w-[calc(25%-0.5625rem)]'
      : 'w-full @xl:w-[calc(50%-0.5rem)] @4xl:w-[calc(33.333%-0.75rem)]',
  );

  /**
   * CSS classes for the height of a box and the space around its text.
   */
  protected readonly boxSize = computed(() =>
    this.isCrowded() ? 'min-h-16 px-3.5 py-2' : 'min-h-18 px-5 py-4 @4xl:min-h-28',
  );
}
