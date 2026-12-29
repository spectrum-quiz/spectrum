import { Component, ElementRef, booleanAttribute, input, model, viewChild } from '@angular/core';

@Component({
  selector: 'sp-field',
  templateUrl: './field.html',
  styleUrl: './field.scss',
})
export class Field {
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly maxLength = input<number>();
  readonly autocomplete = input<string>();
  readonly spellcheck = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly variant = input<'default' | 'code'>('default');
  readonly value = model('');

  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  focus(): void {
    this.control().nativeElement.focus();
  }

  select(): void {
    const control = this.control().nativeElement;
    if (control.value !== this.value()) control.value = this.value();
    control.focus();
    control.select();
  }
}
