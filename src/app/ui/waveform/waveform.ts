import { Component, computed, input } from '@angular/core';

const barHeights = [
  'h-0',
  'h-1/10',
  'h-2/10',
  'h-3/10',
  'h-4/10',
  'h-5/10',
  'h-6/10',
  'h-7/10',
  'h-8/10',
  'h-9/10',
  'h-full',
];

@Component({
  selector: 'sp-waveform',
  host: { 'aria-hidden': 'true' },
  templateUrl: './waveform.html',
  styleUrl: './waveform.scss',
})
export class Waveform {
  readonly samples = input.required<readonly number[]>();
  readonly value = input.required<number>();
  readonly max = input(100);

  protected readonly bars = computed(() =>
    this.samples().map((sample) => barHeights[Math.round(Math.min(Math.max(0, sample), 100) / 10)]),
  );
  protected readonly playedBars = computed(() => (this.value() / this.max()) * this.bars().length);
}
