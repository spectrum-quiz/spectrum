import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Room } from '../../room/room';
import { Button } from '../../ui/button/button';
import { Dialog } from '../../ui/dialog/dialog';
import { Logo } from '../../ui/logo/logo';
import { Invitation } from '../invitation/invitation';
import { Lobby } from '../lobby/lobby';
import { Quizmaster } from '../quizmaster';
import { Stage } from '../stage/stage';
import { TeamPlanner } from '../team-planner/team-planner';

/**
 * How many teams there are when the host starts to arrange them.
 */
const initialTeamCount = 2;

/**
 * The page that is opened on the TV. It opens a room for the players and shows the waiting area,
 * the screen for arranging teams or, once the game has started, the stage.
 */
@Component({
  selector: 'app-host-page',
  imports: [Button, Dialog, Invitation, Lobby, Logo, RouterLink, Stage, TeamPlanner],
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
   * Whether the host is arranging the teams right now.
   */
  protected readonly isPlanningTeams = signal(false);

  /**
   * Opens the room right away, so that the players can join as soon as they see the TV.
   */
  constructor() {
    this.room.open();
  }

  /**
   * Opens the screen for arranging teams. If there are no teams yet, random ones are formed.
   */
  protected planTeams(): void {
    if (this.quizmaster.teams.teams().length === 0) {
      this.quizmaster.teams.draw(initialTeamCount);
    }
    this.isPlanningTeams.set(true);
  }

  /**
   * Ends the game and shows the waiting area again. The teams stay the same.
   */
  protected returnToLobby(): void {
    this.isPlanningTeams.set(false);
    this.quizmaster.endQuiz();
  }
}
