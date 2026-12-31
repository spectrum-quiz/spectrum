import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  untracked,
  viewChildren,
} from '@angular/core';

/**
 * One line of a ranking.
 */
export interface RankingEntry {
  /**
   * Unique text that identifies the entry within its ranking.
   */
  readonly id: string;

  /**
   * Who or what takes the place.
   */
  readonly name: string;

  /**
   * Number of points.
   */
  readonly points: number;

  /**
   * The place, starting with one. Several entries may share a place.
   */
  readonly place: number;
}

/**
 * Milliseconds a line needs to glide to its new place.
 */
const glideDuration = 700;

/**
 * CSS classes for the height of the lines and their text in each size.
 */
const rankingSizes = {
  default: 'gap-1.5 text-lg *:min-h-11',
  small: 'gap-1.5 text-base *:min-h-8',
  tiny: 'gap-1 text-sm *:min-h-6',
};

/**
 * A list of names with their places and points. When the order changes, the lines glide to their
 * new places, so that everybody can see who has overtaken whom.
 */
@Component({
  selector: 'sp-ranking',
  templateUrl: './ranking.html',
  styleUrl: './ranking.scss',
})
export class Ranking {
  /**
   * The lines to show, the best one first.
   */
  readonly entries = input.required<readonly RankingEntry[]>();

  /**
   * How large the lines are. Use a smaller size if there are so many lines that they would not fit
   * on the screen otherwise.
   */
  readonly size = input<keyof typeof rankingSizes>('default');

  /**
   * All CSS classes that result from the chosen size.
   */
  protected readonly appearance = computed(() => rankingSizes[this.size()]);

  /**
   * The lines as they appear on the page, in the same order as the {@link entries}.
   */
  private readonly lines = viewChildren<ElementRef<HTMLElement>>('line');

  /**
   * How far every line was away from the top of the list before the latest change, in pixels. The
   * `id` of the entry leads to the distance.
   */
  private previousPositions: ReadonlyMap<string, number> = new Map();

  /**
   * Lets the lines glide whenever the entries have changed.
   */
  constructor() {
    afterRenderEffect(() => {
      const entries = this.entries();
      untracked(() => this.glide(entries));
    });
  }

  /**
   * Moves every line from its previous place to its new one. The page already shows the new order,
   * so each line first jumps back to where it was and then glides to where it belongs.
   *
   * @param entries The lines that are displayed now.
   */
  private glide(entries: readonly RankingEntry[]): void {
    const lines = this.lines().map(({ nativeElement }) => nativeElement);
    const positions = new Map(entries.map(({ id }, index) => [id, lines[index].offsetTop]));
    entries.forEach(({ id }, index) => {
      const position = positions.get(id)!;
      const distance = (this.previousPositions.get(id) ?? position) - position;
      if (distance !== 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        lines[index].animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], {
          duration: glideDuration,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        });
      }
    });
    this.previousPositions = positions;
  }
}
