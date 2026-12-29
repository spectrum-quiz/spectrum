import { Component, booleanAttribute, input, model } from '@angular/core';

@Component({
  selector: 'sp-switch',
  templateUrl: './switch.html',
  styleUrl: './switch.scss',
})
export class Switch {
  readonly label = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly checked = model(false);
}
