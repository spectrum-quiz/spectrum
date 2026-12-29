import { Component, booleanAttribute, input, model } from '@angular/core';
import { Progress } from '../progress/progress';

/**
 * A knob on a line that people drag to the left or right to pick a number.
 */
@Component({
  selector: 'sp-slider',
  imports: [Progress],
  templateUrl: './slider.html',
  styleUrl: './slider.scss',
})
export class Slider {
  /**
   * Text above the line that explains what the number means.
   */
  readonly label = input.required<string>();

  /**
   * The number at the left end of the line.
   */
  readonly min = input(0);

  /**
   * The number at the right end of the line.
   */
  readonly max = input(100);

  /**
   * Distance between two neighboring numbers that can be picked.
   */
  readonly step = input(1);

  /**
   * Text placed directly behind the number, for example " s" for seconds.
   */
  readonly unit = input('');

  /**
   * Whether the label is hidden to save space. Screen readers still read it aloud.
   */
  readonly compact = input(false, { transform: booleanAttribute });

  /**
   * Whether the slider is greyed out and cannot be moved.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * The picked number.
   */
  readonly value = model.required<number>();
}
