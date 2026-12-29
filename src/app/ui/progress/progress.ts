import { Component, input } from '@angular/core';

/**
 * A thin bar that fills up from left to right to show how much of something is done.
 */
@Component({
  selector: 'sp-progress',
  templateUrl: './progress.html',
  styleUrl: './progress.scss',
})
export class Progress {
  /**
   * Description that screen readers read aloud. It is not visible.
   */
  readonly label = input.required<string>();

  /**
   * How much is done, between zero and {@link max}.
   */
  readonly value = input.required<number>();

  /**
   * The value at which the bar is completely filled.
   */
  readonly max = input(100);
}
