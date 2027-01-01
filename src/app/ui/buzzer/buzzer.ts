import { Component, booleanAttribute, computed, input, output } from '@angular/core';

/**
 * CSS classes for the colors of each tone: those of the side, which is visible below the buzzer,
 * and those of the top. `danger` is for a buzzer that takes something away from another player.
 */
const buzzerTones = {
  primary: { side: 'bg-[#a94f00]', top: 'from-primary-hover to-primary text-on-primary' },
  danger: { side: 'bg-[#8f1d1a]', top: 'from-danger-hover to-danger text-white' },
};

/**
 * A big round button like in a TV quiz show. Its label is whatever is written between the tags.
 *
 * It is as wide as the space it is given, and always as high as it is wide.
 */
@Component({
  selector: 'sp-buzzer',
  templateUrl: './buzzer.html',
  styleUrl: './buzzer.scss',
})
export class Buzzer {
  /**
   * The color of the buzzer.
   */
  readonly tone = input<keyof typeof buzzerTones>('primary');

  /**
   * Whether the buzzer is switched off and does not react.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Reports that somebody hit the buzzer.
   */
  readonly pressed = output<void>();

  /**
   * All CSS classes that result from the chosen tone.
   */
  protected readonly appearance = computed(() => buzzerTones[this.tone()]);

  /**
   * Reacts to a click that was made without touching the screen, for example with the Enter key.
   *
   * Fingers and mice are handled separately, at the very moment they touch the buzzer. A click is
   * only reported once the finger is lifted again, which would be too late in a race against other
   * players.
   *
   * @param click The click as reported by the browser. Its `detail` counts the touches and is zero
   *   for keys.
   */
  protected handleClick(click: MouseEvent): void {
    if (click.detail === 0) {
      this.pressed.emit();
    }
  }
}
