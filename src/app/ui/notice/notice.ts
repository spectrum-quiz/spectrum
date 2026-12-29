import { Component, computed, input } from '@angular/core';

/**
 * CSS classes for the colors of each tone.
 */
const noticeTones = {
  success: 'border-success/25 bg-success/8 text-success',
  warning: 'border-warning/25 bg-warning/8 text-warning',
};

/**
 * A colored box that tells people about something that just happened. The explanation is whatever
 * is written between the tags.
 */
@Component({
  selector: 'sp-notice',
  templateUrl: './notice.html',
  styleUrl: './notice.scss',
})
export class Notice {
  /**
   * Short summary in bold letters.
   */
  readonly heading = input.required<string>();

  /**
   * Whether the box brings good news (`success`) or asks for attention (`warning`).
   */
  readonly tone = input<keyof typeof noticeTones>('success');

  /**
   * All CSS classes that result from the chosen tone.
   */
  protected readonly appearance = computed(() => noticeTones[this.tone()]);
}
