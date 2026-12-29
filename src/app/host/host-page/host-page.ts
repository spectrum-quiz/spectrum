import { Component, computed, inject, signal } from '@angular/core';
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
 * The page that is opened on the TV. It opens a room for the players and shows the waiting area,
 * the screen for creating teams or, once the game has started, the stage.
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
   * Whether the host is creating or changing the teams right now.
   */
  protected readonly isPlanningTeams = signal(false);

  /**
   * Whether a game is running that is not over yet.
   */
  protected readonly isPlaying = computed(() => {
    const quiz = this.quizmaster.quiz();
    return quiz !== null && quiz.phase() !== 'finished';
  });

  /**
   * Opens the room right away, so that the players can join as soon as they see the TV.
   */
  constructor() {
    this.room.open();
  }

  /**
   * Opens the screen for creating teams. From now on, the players can choose a team.
   */
  protected planTeams(): void {
    this.quizmaster.players.teams.prepare();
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
