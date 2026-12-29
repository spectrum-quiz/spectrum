import { Component, computed, input } from '@angular/core';

/**
 * CSS classes for the height of a bar, from invisible to full height in steps of ten percent.
 */
const barHeights = [
  'h-0',
  'h-1/10',
  'h-2/10',
  'h-3/10',
  'h-4/10',
  'h-5/10',
  'h-6/10',
  'h-7/10',
  'h-8/10',
  'h-9/10',
  'h-full',
];

/**
 * A row of vertical bars that pictures how loud a piece of music is over time. Bars that have
 * already been played are bright, the others are dimmed.
 */
@Component({
  selector: 'sp-waveform',
  host: { 'aria-hidden': 'true' },
  templateUrl: './waveform.html',
  styleUrl: './waveform.scss',
})
export class Waveform {
  /**
   * Loudness of each bar, from left to right. Every number is between 0 (silent) and 100 (loud).
   */
  readonly samples = input.required<readonly number[]>();

  /**
   * How much has been played, between zero and {@link max}.
   */
  readonly value = input.required<number>();

  /**
   * The value at which everything has been played.
   */
  readonly max = input(100);

  /**
   * The CSS class with the matching height for every bar.
   */
  protected readonly bars = computed(() =>
    this.samples().map((sample) => barHeights[Math.round(Math.min(Math.max(0, sample), 100) / 10)]),
  );

  /**
   * How many bars have already been played. It is usually not a whole number.
   */
  protected readonly playedBars = computed(() => (this.value() / this.max()) * this.bars().length);
}
