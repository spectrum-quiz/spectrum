import { WritableSignal, computed, signal } from '@angular/core';
import { Player } from './player';
import { PlayerCircle } from './player-circle';
import { ScoreNotes } from './scoreboard-notes';
import { Standing } from './standing';

/**
 * The board on the wall on which everybody can see who has how many points.
 *
 * Every player collects points for themselves. The points of a team are the points of all its
 * members taken together.
 */
export class Scoreboard {
  /**
   * The points of everybody who was there when the board was put up or who has scored since then.
   */
  private readonly scores: WritableSignal<ReadonlyMap<Player, number>>;

  /**
   * All players, the best one first. Nobody disappears from the board when their phone loses the
   * connection. The only exception are people who arrived late and have not scored yet.
   */
  readonly playerRanking = computed<readonly Standing[]>(() =>
    this.rank(
      this.players
        .allPlayers()
        .filter((player) => player.isConnected() || this.scores().has(player))
        .map((player) => ({
          id: player.id(),
          name: player.name(),
          points: this.pointsOf(player),
        })),
    ),
  );

  /**
   * All teams, the best one first. Empty if everybody plays alone.
   */
  readonly teamRanking = computed<readonly Standing[]>(() =>
    this.rank(
      this.players.teams.teams().map((team) => ({
        id: team.id,
        name: team.name(),
        points: this.players
          .allPlayers()
          .filter((player) => player.team() === team)
          .reduce((sum, player) => sum + this.pointsOf(player), 0),
      })),
    ),
  );

  /**
   * The best team or, if everybody plays alone, the best player. There are several if they have
   * equally many points, and none as long as nobody has scored.
   */
  readonly winners = computed<readonly Standing[]>(() => {
    const ranking = this.teamRanking().length > 0 ? this.teamRanking() : this.playerRanking();
    return ranking.filter(({ place, points }) => place === 1 && points > 0);
  });

  /**
   * @param players The people who can collect points, and their teams.
   */
  constructor(private readonly players: PlayerCircle) {
    this.scores = signal(new Map(players.presentPlayers().map((player) => [player, 0])));
  }

  /**
   * Looks up the points of a player.
   *
   * @param player The player to look for.
   * @returns All points of the player taken together. Zero if they have not scored yet.
   */
  pointsOf(player: Player): number {
    return this.scores().get(player) ?? 0;
  }

  /**
   * Gives points to a player.
   *
   * @param player The player who gets the points.
   * @param points The number of points. A negative number takes points away.
   */
  add(player: Player, points: number): void {
    this.scores.update((scores) => new Map(scores).set(player, this.pointsOf(player) + points));
  }

  /**
   * Writes down the points of everybody on the board.
   *
   * @returns The notes. Pass them to {@link restore} to get the same points back.
   */
  takeNotes(): readonly ScoreNotes[] {
    return [...this.scores()].map(([{ id }, points]) => ({ playerId: id(), points }));
  }

  /**
   * Replaces all points with those from the notes.
   *
   * @param notes What was written down earlier.
   */
  restore(notes: readonly ScoreNotes[]): void {
    this.scores.set(new Map());
    for (const { playerId, points } of notes) {
      const player = this.players.find(playerId);
      if (player) {
        this.add(player, points);
      }
    }
  }

  /**
   * Sorts players or teams by their points and gives them their places. Whoever has equally many
   * points stays in the original order.
   *
   * @param entries The players or teams in any order.
   * @returns The ranking, the best one first.
   */
  private rank(entries: readonly Omit<Standing, 'place'>[]): readonly Standing[] {
    const sorted = [...entries].sort((one, other) => other.points - one.points);
    return sorted.map(({ id, name, points }) => ({
      id,
      name,
      points,
      place: sorted.findIndex((entry) => entry.points === points) + 1,
    }));
  }
}
