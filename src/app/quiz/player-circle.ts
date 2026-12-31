import { computed, signal } from '@angular/core';
import { Player } from './player';
import { PlayerCircleNotes } from './player-circle-notes';
import { TeamSheet } from './team-sheet';

/**
 * The players sitting in a circle, one of whom has the turn and one of whom leads the game.
 *
 * The person with the turn chooses the next category. Afterwards the turn is passed on to whoever
 * has waited the longest, so everybody gets to choose equally often. If the players have formed
 * teams, the teams take turns, and so do the members of each team.
 *
 * The game leader is a player like everybody else, but also decides when the game goes on.
 */
export class PlayerCircle {
  /**
   * Everybody who ever joined, in the order in which they sat down. Nobody ever loses their seat.
   */
  private readonly seats = signal<readonly Player[]>([]);

  /**
   * Everybody who has had the turn so far, each person once. The person whose turn was the most
   * recent comes last.
   */
  private readonly turns = signal<readonly Player[]>([]);

  /**
   * The person the host has appointed as the game leader, or `null` if the host has not chosen
   * anybody.
   */
  private readonly appointedLeader = signal<Player | null>(null);

  /**
   * The teams the players can choose from. It is empty if everybody plays alone.
   */
  readonly teams = new TeamSheet(this.seats);

  /**
   * Everybody who ever joined, in the order in which they sat down, no matter whether their phones
   * can be reached.
   */
  readonly allPlayers = this.seats.asReadonly();

  /**
   * The players whose phones can be reached right now.
   */
  readonly presentPlayers = computed(() => this.seats().filter((player) => player.isConnected()));

  /**
   * The players who have a seat but whose phones cannot be reached right now.
   */
  readonly missingPlayers = computed(() => this.seats().filter((player) => !player.isConnected()));

  /**
   * The players who still have to choose a team before they can take part.
   */
  readonly undecidedPlayers = computed(() =>
    this.presentPlayers().filter((player) => this.isUndecided(player)),
  );

  /**
   * The players who can take part right now: their phones can be reached, and they have chosen a
   * team if there are any.
   */
  readonly activePlayers = computed(() =>
    this.presentPlayers().filter((player) => !this.isUndecided(player)),
  );

  /**
   * The person who has the turn, or `null` before the first turn.
   */
  readonly currentPlayer = computed<Player | null>(() => this.turns().at(-1) ?? null);

  /**
   * The game leader, or `null` if nobody's phone can be reached.
   *
   * It is the person the host has appointed. If there is none or if their phone cannot be reached,
   * whoever sat down first stands in for them, so that the game never gets stuck.
   */
  readonly leader = computed<Player | null>(() => {
    const appointedLeader = this.appointedLeader();
    return appointedLeader?.isConnected() ? appointedLeader : (this.presentPlayers()[0] ?? null);
  });

  /**
   * Gives a person a seat. Somebody who already has one (for example because their phone lost the
   * connection for a moment) gets the same seat back and keeps their place in the order.
   *
   * @param id Unique text that identifies the person.
   * @param name Name to show to the other players.
   * @returns The person who has arrived.
   */
  welcome(id: string, name: string): Player {
    const knownPlayer = this.find(id);
    if (knownPlayer) {
      knownPlayer.comeBack(name);
      return knownPlayer;
    }

    const newPlayer = new Player(id, name);
    this.seats.update((seats) => [...seats, newPlayer]);
    return newPlayer;
  }

  /**
   * Looks for a person in the circle.
   *
   * @param id Unique text that identifies the person.
   * @returns The person, or `undefined` if they never joined.
   */
  find(id: string): Player | undefined {
    return this.seats().find((player) => player.id === id);
  }

  /**
   * Tells whether a person still has to choose a team.
   *
   * @param player The person to check.
   * @returns `true` if there are teams but the person does not belong to any of them.
   */
  isUndecided(player: Player): boolean {
    return this.teams.teams().length > 0 && player.team() === null;
  }

  /**
   * Makes a person the game leader instead of the current one.
   *
   * @param player The person who should lead the game.
   */
  appointLeader(player: Player): void {
    this.appointedLeader.set(player);
  }

  /**
   * Gives the turn to the team that has waited the longest, and within this team to the member who
   * has waited the longest. If there are no teams, every person counts as a team of their own.
   * Everybody who cannot take part right now is skipped.
   */
  passTurn(): void {
    const [nextPlayer] = [...this.activePlayers()].sort(
      (one, other) =>
        this.findLastTurnOfTeam(one) - this.findLastTurnOfTeam(other) ||
        this.findLastTurn(one) - this.findLastTurn(other),
    );
    if (nextPlayer) {
      this.turns.update((turns) => [
        ...turns.filter((player) => player !== nextPlayer),
        nextPlayer,
      ]);
    }
  }

  /**
   * Writes down who sits where, who plays with whom, who has had the turn and who leads the game.
   *
   * @returns The notes. Pass them to {@link restore} to get the same circle back.
   */
  takeNotes(): PlayerCircleNotes {
    return {
      players: this.seats().map(({ id, name, team }) => ({
        id,
        name: name(),
        teamId: team()?.id ?? null,
      })),
      turns: this.turns().map(({ id }) => id),
      appointedLeaderId: this.appointedLeader()?.id ?? null,
      teams: this.teams.takeNotes(),
    };
  }

  /**
   * Gives everybody from the notes their seat back. They count as missing until their phones have
   * returned.
   *
   * @param notes What was written down earlier.
   */
  restore(notes: PlayerCircleNotes): void {
    this.teams.restore(notes.teams);
    const players = notes.players.map(({ id, name, teamId }) => {
      const player = new Player(id, name);
      player.team.set(this.teams.teams().find((team) => team.id === teamId) ?? null);
      player.leave();
      return player;
    });
    this.seats.set(players);
    this.turns.set(notes.turns.flatMap((id) => players.find((player) => player.id === id) ?? []));
    this.appointedLeader.set(players.find(({ id }) => id === notes.appointedLeaderId) ?? null);
  }

  /**
   * Finds out how recently a person had the turn.
   *
   * @param player The person to look for.
   * @returns A number that is higher the more recent the turn was. It is -1 if the person has never
   *   had the turn.
   */
  private findLastTurn(player: Player): number {
    return this.turns().indexOf(player);
  }

  /**
   * Finds out how recently anybody from a person's team had the turn.
   *
   * @param player A member of the team.
   * @returns A number that is higher the more recent the turn was. It is -1 if the team has never
   *   had the turn.
   */
  private findLastTurnOfTeam(player: Player): number {
    const team = this.seats().filter((candidate) => candidate.isTeammateOf(player));
    return Math.max(...team.map((member) => this.findLastTurn(member)));
  }
}
