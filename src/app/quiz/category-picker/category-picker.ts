import { Component, input, output } from '@angular/core';
import { CategorySummary } from '../category-summary';

/**
 * Shows all categories as large buttons, so that somebody can choose one. The TV and the phones
 * both use it. Categories without any songs left are greyed out.
 */
@Component({
  selector: 'app-category-picker',
  templateUrl: './category-picker.html',
  styleUrl: './category-picker.scss',
})
export class CategoryPicker {
  /**
   * The categories to choose from.
   */
  readonly categories = input.required<readonly CategorySummary[]>();

  /**
   * Hands over the name of the category somebody has chosen.
   */
  readonly chosen = output<string>();
}
