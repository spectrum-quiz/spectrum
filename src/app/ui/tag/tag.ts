import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

const tagTones = {
  neutral: 'border-border bg-raised text-secondary',
  primary: 'border-primary/45 bg-primary/12 text-primary-hover',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
};

@Component({
  selector: 'sp-tag',
  imports: [NgTemplateOutlet],
  templateUrl: './tag.html',
  styleUrl: './tag.scss',
})
export class Tag {
  readonly tone = input<keyof typeof tagTones>('neutral');
  readonly pressed = input<boolean>();
  readonly activated = output<MouseEvent>();

  protected readonly appearance = computed(() => tagTones[this.tone()]);
}
