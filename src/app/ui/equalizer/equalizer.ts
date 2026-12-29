import { Component, booleanAttribute, input } from '@angular/core';

/**
 * How one bar of the equalizer moves.
 */
interface EqualizerBar {
  /**
   * Greatest height of the bar in percent of the available space.
   */
  readonly height: number;

  /**
   * Milliseconds the bar needs to move from its lowest to its greatest height.
   */
  readonly beat: number;

  /**
   * Milliseconds by which the bar is ahead of the others. Without it, all bars would start
   * together.
   */
  readonly headStart: number;
}

/**
 * Number of bars next to each other.
 */
const barCount = 41;

/**
 * Describes the movement of all bars. Bars in the middle are higher than those at the edges. The
 * odd numbers have no deeper meaning: they only make neighboring bars so different that the
 * movement looks random.
 */
const equalizerBars: readonly EqualizerBar[] = Array.from({ length: barCount }, (_, index) => {
  const distanceToCenter = Math.abs(index / (barCount - 1) - 0.5) * 2;
  return {
    height: (1 - distanceToCenter ** 2 * 0.75) * (60 + ((index * 37) % 41)),
    beat: 420 + ((index * 173) % 380),
    headStart: (index * 311) % 1000,
  };
});

/**
 * A row of bars that dance as if they were following the music.
 *
 * The movement is only decoration. The browser does not allow this page to listen to the sound of a
 * YouTube video, so the bars cannot react to the real music.
 */
@Component({
  selector: 'sp-equalizer',
  host: { 'aria-hidden': 'true' },
  templateUrl: './equalizer.html',
  styleUrl: './equalizer.scss',
})
export class Equalizer {
  /**
   * Whether the bars move. Otherwise they freeze in their current position.
   */
  readonly playing = input(false, { transform: booleanAttribute });

  /**
   * The movement of every bar, from left to right.
   */
  protected readonly bars = equalizerBars;
}
