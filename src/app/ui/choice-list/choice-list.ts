import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, input, output } from '@angular/core';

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
   * Hands over the `id` of the choice somebody has selected.
   */
  readonly chosen = output<string>();
}
