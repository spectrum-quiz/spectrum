import { Component, computed, input } from '@angular/core';

const noticeTones = {
  success: 'border-success/25 bg-success/8 text-success',
  warning: 'border-warning/25 bg-warning/8 text-warning',
};

@Component({
  selector: 'sp-notice',
  templateUrl: './notice.html',
  styleUrl: './notice.scss',
})
export class Notice {
  readonly heading = input.required<string>();
  readonly tone = input<keyof typeof noticeTones>('success');
  protected readonly appearance = computed(() => noticeTones[this.tone()]);
}
