import { Component, computed, input } from '@angular/core';
import { Song } from '../../songbook/song';
import { Burst } from '../../ui/burst/burst';
import { Tag } from '../../ui/tag/tag';

/**
 * Milliseconds to wait before the first word appears. The curtain in front of the video opens
 * first.
 */
const openingDelay = 700;

/**
 * Milliseconds between two words of the title, and between the lines below it.
 */
const stepDelay = 130;

/**
 * The largest number of letters in a title that is displayed in the largest size.
 */
const shortTitleLength = 24;

/**
 * The largest number of letters in the name of an artist that is displayed in the largest size.
 */
const shortArtistLength = 30;

/**
 * Announces on the host screen which song it was: the title appears word by word, followed by the
 * artist and further details. The animation starts as soon as this element appears on the screen.
 *
 * Whatever is written between the tags appears last, below the details. This is the place for the
 * button that moves on.
 */
@Component({
  selector: 'app-answer-reveal',
  imports: [Burst, Tag],
  templateUrl: './answer-reveal.html',
  styleUrl: './answer-reveal.scss',
})
export class AnswerReveal {
  /**
   * The song to announce.
   */
  readonly song = input.required<Song>();

  /**
   * The words of the title. Each of them is animated separately.
   */
  protected readonly titleWords = computed(() => this.song().title.split(/\s+/));

  /**
   * CSS class for the size of the title. Long titles are smaller, so that nobody has to scroll.
   */
  protected readonly titleSize = computed(() =>
    this.song().title.length > shortTitleLength ? 'text-4xl' : 'text-5xl',
  );

  /**
   * CSS class for the size of the artist. Long lists of artists are smaller, so that nobody has to
   * scroll.
   */
  protected readonly artistSize = computed(() =>
    this.song().artist.length > shortArtistLength ? 'text-xl' : 'text-3xl',
  );

  /**
   * Calculates when a part of the announcement appears.
   *
   * @param step Position of the part in the order of appearance, counted from zero.
   * @returns Number of milliseconds to wait before it appears.
   */
  protected delayOf(step: number): number {
    return openingDelay + step * stepDelay;
  }
}
