import { Component, booleanAttribute, input, model } from '@angular/core';

@Component({
  selector: 'sp-select',
  templateUrl: './select.html',
  styleUrl: './select.scss',
})
export class Select {
  readonly label = input.required<string>();
  readonly options = input.required<readonly string[]>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly value = model.required<string>();
}
