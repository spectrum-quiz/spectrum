import { Component, input, output } from '@angular/core';
import { GameSnapshot } from '../../room/game-snapshot';
import { Button } from '../../ui/button/button';

/**
 * The additional buttons on the phone of the game leader. Like the remote control of a TV, they
 * move the game on. It always offers only what makes sense at the moment.
 */
@Component({
  selector: 'app-remote-control',
  imports: [Button],
  templateUrl: './remote-control.html',
  styleUrl: './remote-control.scss',
})
export class RemoteControl {
  /**
   * The latest state of the game.
   */
  readonly snapshot = input.required<GameSnapshot>();

  /**
   * Reports that the answer should be revealed now.
   */
  readonly revealRequested = output<void>();

  /**
   * Reports that everybody has seen the answer and the game should go on.
   */
  readonly continued = output<void>();
}
