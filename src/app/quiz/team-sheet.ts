import { Signal, computed, signal } from '@angular/core';
import { Player } from './player';
import { shuffle } from './shuffle';
import { Team } from './team';
import { TeamSheetNotes } from './team-sheet-notes';

/**
 * The names teams have until the host types in others. There can be at most as many teams as there
 * are names.
 */
const defaultNames = ['Team A', 'Team B', 'Team C', 'Team D', 'Team E', 'Team F'];

/**
 * The smallest number of teams, because a single team would have nobody to play against.
 */
const smallestTeamCount = 2;

/**
 * A list on the wall with all teams. The host writes the teams on it, and the players choose one of
 * them. As long as the list is empty, everybody plays alone.
 */
export class TeamSheet {
  /**
   * The teams as a changeable list. Only the sheet itself may change it.
   */
  private readonly entries = signal<readonly Team[]>([]);

  /**
   * How many teams have ever been written on the sheet. It provides every team with an `id` that no
   * other team had before.
   */
  private entryCount = 0;

  /**
   * All teams. Empty if everybody plays alone.
   */
  readonly teams = this.entries.asReadonly();

  /**
   * Whether there is room for another team.
   */
  readonly canAdd = computed(() => this.teams().length < defaultNames.length);

  /**
   * Whether there are enough teams to do without one of them.
   */
  readonly canRemove = computed(() => this.teams().length > smallestTeamCount);

  /**
   * @param everybody All players of the game, including those whose phones cannot be reached.
   */
  constructor(private readonly everybody: Signal<readonly Player[]>) {}

  /**
   * Makes sure that there are enough teams to choose from. Existing teams stay as they are.
   */
  prepare(): void {
    while (this.teams().length < smallestTeamCount) {
      this.add();
    }
  }

  /**
   * Writes another team without any members on the sheet. Nothing happens if the sheet is full.
   */
  add(): void {
    const takenNames = this.teams().map((team) => team.defaultName);
    const freeName = defaultNames.find((name) => !takenNames.includes(name));
    if (freeName) {
      this.entryCount++;
      const team = new Team(`team-${this.entryCount}`, freeName, this.everybody);
      this.entries.update((teams) => [...teams, team]);
    }
  }

  /**
   * Removes a team. Its members have to choose another one. Nothing happens if there would not be
   * enough teams left.
   *
   * @param team The team to remove.
   */
  remove(team: Team): void {
    if (this.canRemove()) {
      this.entries.update((teams) => teams.filter((candidate) => candidate !== team));
      this.everybody()
        .filter((player) => player.team() === team)
        .forEach((player) => player.team.set(null));
    }
  }

  /**
   * Looks for a team.
   *
   * @param id Unique text that identifies the team.
   * @returns The team, or `undefined` if it is not on the sheet.
   */
  find(id: string): Team | undefined {
    return this.teams().find((team) => team.id === id);
  }

  /**
   * Distributes everybody whose phone can be reached at random. The players are dealt one by one
   * like cards, so the sizes of the teams differ by one player at most.
   */
  mix(): void {
    const teams = this.teams();
    if (teams.length > 0) {
      shuffle(this.everybody().filter((player) => player.isConnected())).forEach((player, index) =>
        player.team.set(teams[index % teams.length]),
      );
    }
  }

  /**
   * Writes down all teams, but not who belongs to them.
   *
   * @returns The notes. Pass them to {@link restore} to get the same teams back.
   */
  takeNotes(): TeamSheetNotes {
    return {
      entryCount: this.entryCount,
      teams: this.teams().map(({ id, defaultName, customName }) => ({
        id,
        defaultName,
        customName: customName(),
      })),
    };
  }

  /**
   * Replaces all teams with those from the notes. They do not have any members at first.
   *
   * @param notes What was written down earlier.
   */
  restore(notes: TeamSheetNotes): void {
    this.entryCount = notes.entryCount;
    this.entries.set(
      notes.teams.map(({ id, defaultName, customName }) => {
        const team = new Team(id, defaultName, this.everybody);
        team.customName.set(customName);
        return team;
      }),
    );
  }

  /**
   * Throws all teams away, so that everybody plays alone again.
   */
  dissolve(): void {
    this.entries.set([]);
    this.everybody().forEach((player) => player.team.set(null));
  }
}
