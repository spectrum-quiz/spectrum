import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

/**
 * CSS classes for the colors of each tone.
 */
const tagTones = {
  neutral: 'border-border bg-raised text-secondary',
  primary: 'border-primary/45 bg-primary/12 text-primary-hover',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
};

/**
 * A small pill-shaped label for a short piece of information, for example a name or a year. It can
 * also be used as a button that is switched on and off.
 */
@Component({
  selector: 'sp-tag',
  imports: [NgTemplateOutlet],
  templateUrl: './tag.html',
  styleUrl: './tag.scss',
})
export class Tag {
  /**
   * The color of the tag.
   */
  readonly tone = input<keyof typeof tagTones>('neutral');

  /**
   * Whether the tag is switched on. If this is left out, the tag is a plain label that cannot be
   * pressed.
   */
  readonly pressed = input<boolean>();

  /**
   * Reports that somebody pressed the tag. This never happens for plain labels.
   */
  readonly activated = output<MouseEvent>();

  /**
   * All CSS classes that result from the chosen tone.
   */
  protected readonly appearance = computed(() => tagTones[this.tone()]);
}
