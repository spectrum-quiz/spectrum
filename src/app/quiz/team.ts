import { Signal, computed, signal } from '@angular/core';
import { Player } from './player';

/**
 * Some players who play together against the other teams.
 */
export class Team {
  /**
   * The name the host has typed in. Empty if the team should keep its default name.
   */
  readonly customName = signal('');

  /**
   * Name to show on the screens, for example "The Beatles fans".
   */
  readonly name = computed(() => this.customName().trim() || this.defaultName);

  /**
   * The players of the team whose phones can be reached right now.
   */
  readonly members = computed<readonly Player[]>(() =>
    this.everybody().filter((player) => player.isConnected() && player.team() === this),
  );

  /**
   * @param id Unique text that identifies the team, because its name may change at any time.
   * @param defaultName Name of the team as long as the host has not typed in another one.
   * @param everybody All players of the game, no matter which team they play for.
   */
  constructor(
    readonly id: string,
    readonly defaultName: string,
    private readonly everybody: Signal<readonly Player[]>,
  ) {}
}
