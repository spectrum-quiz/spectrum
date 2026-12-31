import { Component, inject } from '@angular/core';
import { Player } from '../../quiz/player';
import { Button } from '../../ui/button/button';
import { Dialog } from '../../ui/dialog/dialog';
import { Tag } from '../../ui/tag/tag';
import { Quizmaster } from '../quizmaster';

/**
 * A button on the host screen that says who the game leader is. It opens a window in which the host
 * can appoint somebody else. Nothing is displayed as long as there are no players.
 */
@Component({
  selector: 'app-leader-picker',
  imports: [Button, Dialog, Tag],
  templateUrl: './leader-picker.html',
  styleUrl: './leader-picker.scss',
})
export class LeaderPicker {
  /**
   * Everybody who takes part, including the game leader.
   */
  protected readonly players = inject(Quizmaster).players;

  /**
   * Makes a player the game leader and closes the window.
   *
   * @param player The player the host has selected.
   * @param dialog The window to close.
   */
  protected appoint(player: Player, dialog: Dialog): void {
    this.players.appointLeader(player);
    dialog.close();
  }
}
