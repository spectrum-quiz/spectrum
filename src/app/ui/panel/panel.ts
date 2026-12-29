import { Component, input } from '@angular/core';

@Component({
  selector: 'sp-panel',
  templateUrl: './panel.html',
  styleUrl: './panel.scss',
})
export class Panel {
  readonly labelledBy = input<string>();
  readonly variant = input<'default' | 'highlight'>('default');
}
