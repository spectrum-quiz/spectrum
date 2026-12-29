import { computed, signal } from '@angular/core';
import { Player } from './player';
import { PlayerCircle } from './player-circle';
import { shuffle } from './shuffle';

/**
 * Some players who play together against the other teams.
 */
export interface Team {
  /**
   * Name to show on the screen, for example "Team A". No two teams share a name.
   */
  readonly name: string;

  /**
   * The players of the team whose phones can be reached right now.
   */
  readonly members: readonly Player[];
}

/**
 * The names teams get, in this order. There can be at most as many teams as there are names.
 */
export const teamNames = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E', 'Team F'];

/**
 * The sheet of paper that says who plays in which team. As long as it is empty, everybody plays
 * alone.
 */
export class TeamSheet {
  /**
   * The names of the teams that take part.
   */
  private readonly names = signal<readonly string[]>([]);

  /**
   * All teams with their members. Empty if everybody plays alone.
   */
  readonly teams = computed<readonly Team[]>(() =>
    this.names().map((name) => ({
      name,
      members: this.players.presentPlayers().filter((player) => player.team() === name),
    })),
  );

  /**
   * @param players Everybody who can be part of a team.
   */
  constructor(private readonly players: PlayerCircle) {}

  /**
   * Forms new, random teams. The players are dealt one by one like cards, so the sizes of the teams
   * differ by one player at most.
   *
   * @param teamCount How many teams to form.
   */
  draw(teamCount: number): void {
    const names = teamNames.slice(0, teamCount);
    this.names.set(names);
    shuffle(this.players.presentPlayers()).forEach((player, index) =>
      player.team.set(names[index % names.length]),
    );
  }

  /**
   * Moves a player to the next team on the sheet. The first team follows after the last one.
   *
   * @param player The person to move.
   */
  moveOn(player: Player): void {
    const names = this.names();
    const current = names.findIndex((name) => name === player.team());
    player.team.set(names[(current + 1) % names.length] ?? null);
  }

  /**
   * Finds a place for somebody who has just arrived. People who come back stay in their team.
   * Everybody else joins the smallest team, or plays alone if there are no teams.
   *
   * @param player The person who has arrived.
   */
  include(player: Player): void {
    if (this.names().some((name) => name === player.team())) {
      return;
    }

    const [smallestTeam] = [...this.teams()].sort(
      (one, other) => one.members.length - other.members.length,
    );
    player.team.set(smallestTeam?.name ?? null);
  }

  /**
   * Throws the sheet away, so that everybody plays alone again.
   */
  dissolve(): void {
    this.names.set([]);
    this.players.presentPlayers().forEach((player) => player.team.set(null));
  }
}
