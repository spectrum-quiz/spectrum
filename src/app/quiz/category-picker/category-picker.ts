import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, input, output } from '@angular/core';
import { CategorySummary } from '../category-summary';

/**
 * Shows all categories as large boxes. On the phones they are buttons, so that the player who has
 * the turn can choose one. The TV only displays them for everybody to see. Categories without any
 * songs left are greyed out.
 *
 * The number of boxes in a row depends on the space the picker is given, not on the size of the
 * screen.
 */
@Component({
  selector: 'app-category-picker',
  imports: [NgTemplateOutlet],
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
}
