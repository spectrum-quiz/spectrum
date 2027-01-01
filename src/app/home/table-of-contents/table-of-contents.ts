import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { manualChapters } from '../manual/manual-chapters';

/**
 * A row of links that lead directly to the chapters of the manual. It works on every page, not only
 * on the one that contains the manual.
 */
@Component({
  selector: 'app-table-of-contents',
  imports: [RouterLink],
  templateUrl: './table-of-contents.html',
  styleUrl: './table-of-contents.scss',
})
export class TableOfContents {
  /**
   * The chapters to link to.
   */
  protected readonly chapters = manualChapters;
}
