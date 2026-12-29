import { Component, input } from '@angular/core';

/**
 * A box with rounded corners that groups things which belong together. Its content is whatever is
 * written between the tags.
 */
@Component({
  selector: 'sp-panel',
  templateUrl: './panel.html',
  styleUrl: './panel.scss',
})
export class Panel {
  /**
   * The `id` of the element that contains the heading of the box. Screen readers read it aloud.
   */
  readonly labelledBy = input<string>();

  /**
   * How the box looks. `highlight` adds a color gradient and a shadow for the most important box.
   */
  readonly variant = input<'default' | 'highlight'>('default');
}
