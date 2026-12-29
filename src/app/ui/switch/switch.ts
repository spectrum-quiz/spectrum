import { Component, booleanAttribute, input, model } from '@angular/core';

/**
 * A small light switch that is either on or off.
 */
@Component({
  selector: 'sp-switch',
  templateUrl: './switch.html',
  styleUrl: './switch.scss',
})
export class Switch {
  /**
   * Text next to the switch that explains what it turns on.
   */
  readonly label = input.required<string>();

  /**
   * Whether the switch is greyed out and cannot be changed.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Whether the switch is on.
   */
  readonly checked = model(false);
}
