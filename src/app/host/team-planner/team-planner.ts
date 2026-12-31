import { Component, inject, output, signal } from '@angular/core';
import { maximumNameLength } from '../../room/player-message';
import { Button } from '../../ui/button/button';
import { Field } from '../../ui/field/field';
import { Panel } from '../../ui/panel/panel';
import { Tag } from '../../ui/tag/tag';
import { Quizmaster } from '../quizmaster';

/**
 * The part of the host screen where the host creates the teams and gives them names. The players
 * choose their team on their phones, and everybody can see here who plays with whom.
 */
@Component({
  selector: 'app-team-planner',
  imports: [Button, Field, Panel, Tag],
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
   * Everybody who takes part.
   */
  protected readonly players = this.quizmaster.players;

  /**
   * The list of all teams.
   */
  protected readonly teamSheet = this.players.teams;

  /**
   * Longest name a team can have, counted in characters.
   */
  protected readonly maximumNameLength = maximumNameLength;

  /**
   * How often the players have been mixed. Every time, all names pop up again, so that everybody
   * notices that something has happened.
   */
  protected readonly mixCount = signal(0);

  /**
   * Distributes all players to the teams at random.
   */
  protected mix(): void {
    this.teamSheet.mix();
    this.mixCount.update((count) => count + 1);
  }

  /**
   * Throws the teams away and returns to the waiting area.
   */
  protected playWithoutTeams(): void {
    this.teamSheet.dissolve();
    this.closed.emit();
  }
}
