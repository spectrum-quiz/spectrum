import { Component, booleanAttribute, input, model } from '@angular/core';
import { Progress } from '../progress/progress';

@Component({
  selector: 'sp-slider',
  imports: [Progress],
  templateUrl: './slider.html',
  styleUrl: './slider.scss',
})
export class Slider {
  readonly label = input.required<string>();
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly unit = input('');
  readonly compact = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly value = model.required<number>();
}
