import { Component, booleanAttribute, computed, input, output } from '@angular/core';

const buttonVariants = {
  primary: 'border-transparent bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border-control bg-raised text-foreground hover:bg-border',
  ghost: 'border-transparent text-secondary hover:bg-raised hover:text-foreground',
};

const buttonSizes = {
  default: 'min-h-11 px-4',
  compact: 'min-h-9 px-3',
  icon: 'size-11',
};

@Component({
  selector: 'sp-button',
  templateUrl: './button.html',
  styleUrl: './button.scss',
})
export class Button {
  readonly variant = input<keyof typeof buttonVariants>('primary');
  readonly size = input<keyof typeof buttonSizes>('default');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly autofocus = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>();
  readonly activated = output<MouseEvent>();

  protected readonly appearance = computed(
    () => `${buttonVariants[this.variant()]} ${buttonSizes[this.size()]}`,
  );
}
