import { Component, computed, input } from '@angular/core';
import { encode } from 'uqr';

/**
 * A square pattern that phones can scan with their camera to open a web address without typing it.
 */
@Component({
  selector: 'sp-qr-code',
  templateUrl: './qr-code.html',
  styleUrl: './qr-code.scss',
})
export class QrCode {
  /**
   * The text hidden in the pattern, usually a web address.
   */
  readonly text = input.required<string>();

  /**
   * Description that screen readers read aloud, because the pattern itself cannot be read by
   * humans.
   */
  readonly label = input.required<string>();

  /**
   * The pattern as a grid of rows. Every `true` stands for a dark square.
   */
  private readonly pattern = computed(() => encode(this.text(), { border: 2 }));

  /**
   * Number of squares along each side of the pattern.
   */
  protected readonly size = computed(() => this.pattern().size);

  /**
   * Drawing instructions in the SVG path language. For every dark square they say: move to its
   * corner, then draw a line around it.
   */
  protected readonly darkSquares = computed(() =>
    this.pattern()
      .data.flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : '')))
      .join(''),
  );
}
