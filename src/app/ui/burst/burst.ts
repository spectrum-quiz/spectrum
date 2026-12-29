import { Component, input } from '@angular/core';

/**
 * One of the pieces that fly outwards.
 */
interface BurstPiece {
  /**
   * Direction of flight in degrees. Zero points upwards.
   */
  readonly angle: number;

  /**
   * How far the piece flies, measured in the text size of the surrounding element.
   */
  readonly distance: number;

  /**
   * Milliseconds the piece waits before it takes off.
   */
  readonly delay: number;
}

/**
 * Number of pieces.
 */
const pieceCount = 28;

/**
 * Describes the flight of all pieces. They are spread evenly over a full circle, but fly
 * differently far, so that it looks like a small firework.
 */
const burstPieces: readonly BurstPiece[] = Array.from({ length: pieceCount }, (_, index) => ({
  angle: (index * 360) / pieceCount,
  distance: 11 + ((index * 7) % 5) * 2.2,
  delay: (index % 4) * 45,
}));

/**
 * A small firework of sound bars that is set off once, shortly after it appears on the screen. It
 * starts in the center of the surrounding element and does not get in the way of anything else.
 */
@Component({
  selector: 'sp-burst',
  host: { 'aria-hidden': 'true' },
  templateUrl: './burst.html',
  styleUrl: './burst.scss',
})
export class Burst {
  /**
   * Milliseconds to wait before the firework is set off.
   */
  readonly delay = input(0);

  /**
   * The flight of every piece.
   */
  protected readonly pieces = burstPieces;
}
