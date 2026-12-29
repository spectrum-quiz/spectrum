import { Component, booleanAttribute, computed, input, output } from '@angular/core';

/**
 * CSS classes for the color scheme of each variant.
 *
 * `primary` is for the most important action on the screen, `secondary` for other actions and
 * `ghost` for actions that should not draw any attention.
 */
const buttonVariants = {
  primary: 'border-transparent bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border-control bg-raised text-foreground hover:bg-border',
  ghost: 'border-transparent text-secondary hover:bg-raised hover:text-foreground',
};

/**
 * CSS classes for the dimensions of each size. `icon` is a square for buttons that contain only a
 * symbol.
 */
const buttonSizes = {
  default: 'min-h-11 px-4',
  compact: 'min-h-9 px-3',
  icon: 'size-11',
};

/**
 * A button that people can press to make something happen. Its label is whatever is written between
 * the tags: `<sp-button>Start</sp-button>`.
 */
@Component({
  selector: 'sp-button',
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  /**
   * How prominent the button looks.
   */
  readonly variant = input<keyof typeof buttonVariants>('primary');

  /**
   * How large the button is.
   */
  readonly size = input<keyof typeof buttonSizes>('default');

  /**
   * What the browser does when the button is pressed inside a form: `submit` sends the form,
   * `reset` empties it and `button` does nothing on its own.
   */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  /**
   * Whether the button is greyed out and cannot be pressed.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Whether the button is selected as soon as it appears, so that it reacts to the Enter key.
   */
  readonly autofocus = input(false, { transform: booleanAttribute });

  /**
   * Description that screen readers read aloud. Needed only if the button has no visible text.
   */
  readonly ariaLabel = input<string>();

  /**
   * Reports that somebody pressed the button.
   */
  readonly activated = output<MouseEvent>();

  /**
   * All CSS classes that result from the chosen variant and size.
   */
  protected readonly appearance = computed(
    () => `${buttonVariants[this.variant()]} ${buttonSizes[this.size()]}`,
  );
}
