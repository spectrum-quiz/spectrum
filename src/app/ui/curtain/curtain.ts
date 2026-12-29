import { Component, booleanAttribute, input } from '@angular/core';

/**
 * A theater curtain that hides whatever is behind it. When it opens, both halves slide apart.
 *
 * Whatever is written between the tags is displayed on the front of the closed curtain. The curtain
 * covers the whole surrounding element, which must be positioned (for example with the class
 * `relative`) and cut off everything that sticks out (`overflow-hidden`).
 */
@Component({
  selector: 'sp-curtain',
  templateUrl: './curtain.html',
  styleUrl: './curtain.scss',
})
export class Curtain {
  /**
   * Whether the curtain is open, so that everybody can see what is behind it.
   */
  readonly open = input(false, { transform: booleanAttribute });
}
