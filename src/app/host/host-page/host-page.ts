import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OnlineCount } from '../../room/online-count/online-count';
import { Room } from '../../room/room';
import { ScreenLight } from '../../room/screen-light';
import { Button } from '../../ui/button/button';
import { Dialog } from '../../ui/dialog/dialog';
import { Logo } from '../../ui/logo/logo';
import { Intermission } from '../intermission/intermission';
import { Invitation } from '../invitation/invitation';
import { Lobby } from '../lobby/lobby';
import { Quizmaster } from '../quizmaster';
import { ScorePanel } from '../score-panel/score-panel';
import { Stage } from '../stage/stage';
import { TeamPlanner } from '../team-planner/team-planner';

/**
 * The page on the host screen, which is the one screen that everybody can see, such as a laptop, a
 * projector or a TV set. It opens a room for the players and shows the waiting area, the screen for
 * creating teams or, once the game has started, the stage together with the points.
 */
@Component({
  selector: 'app-host-page',
  imports: [
    Button,
    Dialog,
    Intermission,
    Invitation,
    Lobby,
    Logo,
    OnlineCount,
    RouterLink,
    ScorePanel,
    Stage,
    TeamPlanner,
  ],
  providers: [Room, Quizmaster, ScreenLight],
  templateUrl: './host-page.html',
  styleUrl: './host-page.scss',
  host: { '(window:beforeunload)': 'warnBeforeLeaving($event)' },
})
export class HostPage {
  /**
   * Runs the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * The room in which the host screen and the phones meet.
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
   * Opens the room right away, so that the players can join as soon as they see the host screen.
   * The screen stays switched on as long as the page is open.
   */
  constructor() {
    inject(ScreenLight).keepOn();
    void this.quizmaster.openRoom();
  }

  /**
   * Makes the browser ask before it closes the page in the middle of a game. A reloaded game can be
   * continued, but a closed one is gone, and the browser does not tell which of them it will be.
   *
   * @param event The browser's announcement that the page is about to disappear.
   */
  protected warnBeforeLeaving(event: BeforeUnloadEvent): void {
    if (this.isPlaying()) {
      event.preventDefault();
    }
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
