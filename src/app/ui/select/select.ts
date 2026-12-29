import { Component, booleanAttribute, input, model } from '@angular/core';

/**
 * A labelled box that opens a list from which people pick exactly one entry.
 */
@Component({
  selector: 'sp-select',
  templateUrl: './select.html',
  styleUrl: './select.scss',
})
export class Select {
  /**
   * Text above the box that explains what to pick.
   */
  readonly label = input.required<string>();

  /**
   * All entries of the list. Every entry must be different from the others.
   */
  readonly options = input.required<readonly string[]>();

  /**
   * Whether the box is greyed out and cannot be changed.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * The picked entry. It must be one of the {@link options}.
   */
  readonly value = model.required<string>();
}
