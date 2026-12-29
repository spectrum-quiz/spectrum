import { Component, input } from '@angular/core';

@Component({
  selector: 'sp-progress',
  templateUrl: './progress.html',
  styleUrl: './progress.scss',
})
export class Progress {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly max = input(100);
}
