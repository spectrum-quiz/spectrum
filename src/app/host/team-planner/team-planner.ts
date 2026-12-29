import {
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { Player } from '../../quiz/player';
import { teamNames } from '../../quiz/team-sheet';
import { Button } from '../../ui/button/button';
import { Panel } from '../../ui/panel/panel';
import { Slider } from '../../ui/slider/slider';
import { Quizmaster } from '../quizmaster';

/**
 * The screen on the TV where the host arranges the teams while everybody is watching. Teams are
 * formed at random, and the host can move single players afterwards.
 */
@Component({
  selector: 'app-team-planner',
  imports: [Button, Panel, Slider],
  templateUrl: './team-planner.html',
  styleUrl: './team-planner.scss',
})
export class TeamPlanner {
  /**
   * Reports that the host wants to return to the waiting area.
   */
  readonly closed = output<void>();

  /**
   * Knows the players and their teams, and starts the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * Allows to do something outside of the constructor that needs the help of Angular.
   */
  private readonly injector = inject(Injector);

  /**
   * All teams with their members.
   */
  protected readonly teams = this.quizmaster.teams.teams;

  /**
   * How often the teams have been shuffled. Every shuffle makes all names pop up again, so that
   * everybody notices that something has happened.
   */
  protected readonly shuffleCount = signal(0);

  /**
   * The largest number of teams the host can select. More teams than players would make no sense.
   */
  protected readonly largestTeamCount = computed(() => {
    const playerCount = this.quizmaster.players.presentPlayers().length;
    return Math.max(this.teams().length, Math.min(playerCount, teamNames.length));
  });

  /**
   * Forms new, random teams.
   *
   * @param teamCount How many teams to form.
   */
  protected shuffle(teamCount: number): void {
    this.quizmaster.teams.draw(teamCount);
    this.shuffleCount.update((count) => count + 1);
  }

  /**
   * Moves a player to the next team. Their name then appears in another place on the screen, so it
   * is selected again. This way a player can be moved several times in a row with the keyboard or a
   * remote control.
   *
   * @param player The person to move.
   */
  protected moveOn(player: Player): void {
    this.quizmaster.teams.moveOn(player);
    afterNextRender(
      () => document.querySelector<HTMLElement>(`[id="${this.chipId(player)}"] button`)?.focus(),
      { injector: this.injector },
    );
  }

  /**
   * Throws the teams away and returns to the waiting area.
   */
  protected playWithoutTeams(): void {
    this.quizmaster.teams.dissolve();
    this.closed.emit();
  }

  /**
   * Names the element that shows a player, so that it can be found again.
   *
   * @param player The person who is shown.
   * @returns Text that is unique on the page.
   */
  protected chipId(player: Player): string {
    return `player-${player.id}`;
  }
}
