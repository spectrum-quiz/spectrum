import { Component, booleanAttribute, input, output } from '@angular/core';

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
   * Whether the buzzer is switched off and does not react.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Reports that somebody hit the buzzer.
   */
  readonly pressed = output<void>();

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
