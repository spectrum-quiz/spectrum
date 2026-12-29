import { Component, inject } from '@angular/core';
import { Button } from '../../ui/button/button';
import { Tag } from '../../ui/tag/tag';
import { Quizmaster } from '../quizmaster';
import { RoomDoor } from '../room-door/room-door';

/**
 * The screen on the TV after a running game was interrupted, for example because the page was
 * reloaded. It shows whose phones have already returned, so that nobody misses the next song.
 *
 * The game only goes on after a click. This also has a technical reason: most browsers do not play
 * any sound before somebody has clicked on the page.
 */
@Component({
  selector: 'app-intermission',
  imports: [Button, RoomDoor, Tag],
  templateUrl: './intermission.html',
  styleUrl: './intermission.scss',
})
export class Intermission {
  /**
   * Knows the players and continues the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * Everybody who takes part.
   */
  protected readonly players = this.quizmaster.players;
}
