import { Component, ElementRef, booleanAttribute, input, model, viewChild } from '@angular/core';

/**
 * A labelled box in which people can type a single line of text. Anything written between the tags,
 * for example a button, appears to the right of the box.
 */
@Component({
  selector: 'sp-field',
  templateUrl: './field.html',
  styleUrl: './field.scss',
})
export class Field {
  /**
   * Unique `id` for the text box. It must not appear anywhere else on the page.
   */
  readonly controlId = input.required<string>();

  /**
   * Text above the box that explains what to type.
   */
  readonly label = input.required<string>();

  /**
   * Grey example text that is visible while the box is empty.
   */
  readonly placeholder = input('');

  /**
   * Highest number of characters people can type. Unlimited if left out.
   */
  readonly maxLength = input<number>();

  /**
   * Tells the browser which saved information it may suggest, for example "nickname" or "off".
   */
  readonly autocomplete = input<string>();

  /**
   * Whether the browser marks spelling mistakes.
   */
  readonly spellcheck = input(true, { transform: booleanAttribute });

  /**
   * Whether the box is greyed out and cannot be changed.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * How the text looks. `code` shows widely spaced capital letters, which suits short codes.
   */
  readonly variant = input<'default' | 'code'>('default');

  /**
   * The typed text. It is updated with every key press.
   */
  readonly value = model('');

  /**
   * The browser's own text box, which does the actual work.
   */
  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  /**
   * Moves the text cursor into the box.
   */
  focus(): void {
    this.control().nativeElement.focus();
  }

  /**
   * Marks the whole text, so that it can be copied or overwritten right away.
   */
  select(): void {
    const control = this.control().nativeElement;
    if (control.value !== this.value()) {
      control.value = this.value();
    }
    control.focus();
    control.select();
  }
}
