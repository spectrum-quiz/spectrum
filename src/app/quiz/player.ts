import { signal } from '@angular/core';
import { Team } from './team';

/**
 * A person who takes part in the game with their own phone.
 */
export class Player {
  /**
   * Name the person typed in on their phone. It is shown to everybody.
   */
  readonly name = signal('');

  /**
   * Whether the person's phone can currently be reached. It becomes `false` when the phone loses
   * its internet connection or the page is closed.
   */
  readonly isConnected = signal(true);

  /**
   * The team the person plays for. It is `null` if they play alone or have not chosen a team yet.
   */
  readonly team = signal<Team | null>(null);

  /**
   * @param id Unique text that identifies this person, because two people may share a name.
   * @param name Name the person typed in on their phone.
   */
  constructor(
    readonly id: string,
    name: string,
  ) {
    this.name.set(name);
  }

  /**
   * Tells whether two people play together.
   *
   * @param other The other person.
   * @returns `true` if both are in the same team or if both are the same person.
   */
  isTeammateOf(other: Player): boolean {
    return this === other || (this.team() !== null && this.team() === other.team());
  }

  /**
   * Notes that the person's phone can no longer be reached. The person still belongs to the game.
   */
  leave(): void {
    this.isConnected.set(false);
  }

  /**
   * Notes that the person's phone can be reached again.
   *
   * @param name Name the person typed in this time. It may differ from the previous one.
   */
  comeBack(name: string): void {
    this.name.set(name);
    this.isConnected.set(true);
  }
}
