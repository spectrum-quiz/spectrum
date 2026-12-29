import { Component, computed, input } from '@angular/core';

/**
 * A ring that empties while time runs out, with the remaining seconds in its center. It only
 * displays the time. Somebody else has to do the counting and pass in a new number every second.
 *
 * The ring is as wide as the space it is given, and always as high as it is wide.
 */
@Component({
  selector: 'sp-countdown-ring',
  templateUrl: './countdown-ring.html',
  styleUrl: './countdown-ring.scss',
})
export class CountdownRing {
  /**
   * Full seconds that are left.
   */
  readonly secondsLeft = input.required<number>();

  /**
   * Number of seconds the countdown started with. The ring is completely filled at this value.
   */
  readonly totalSeconds = input.required<number>();

  /**
   * How much of the ring is empty, between 0 (completely filled) and 1 (completely empty).
   *
   * The ring needs one second to move to a new value. It is therefore always sent to where it has
   * to be one second later, so that it is empty at the exact moment the time is up.
   */
  protected readonly emptyShare = computed(
    () => 1 - Math.max(0, this.secondsLeft() - 1) / this.totalSeconds(),
  );
}
