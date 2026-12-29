import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Room } from '../../room/room';
import { Logo } from '../../ui/logo/logo';
import { Lobby } from '../lobby/lobby';
import { Quizmaster } from '../quizmaster';
import { Stage } from '../stage/stage';

/**
 * The page that is opened on the TV. It opens a room for the players and shows the waiting area or,
 * once the game has started, the stage.
 */
@Component({
  selector: 'app-host-page',
  imports: [Lobby, Logo, RouterLink, Stage],
  providers: [Room, Quizmaster],
  templateUrl: './host-page.html',
  styleUrl: './host-page.scss',
})
export class HostPage {
  /**
   * Runs the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * The room in which the TV and the phones meet.
   */
  protected readonly room = inject(Room);

  /**
   * Opens the room right away, so that the players can join as soon as they see the TV.
   */
  constructor() {
    this.room.open();
  }
}
