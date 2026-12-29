import { computed, signal } from '@angular/core';
import { Player } from './player';

/**
 * The players sitting in a circle, one of whom has the turn.
 *
 * The person with the turn chooses the next category. Afterwards the turn is passed on to the next
 * person in the circle, so everybody gets to choose equally often.
 */
export class PlayerCircle {
  /**
   * Everybody who ever joined, in the order in which they sat down. Nobody ever loses their seat.
   */
  private readonly seats = signal<readonly Player[]>([]);

  /**
   * Position of the person who has the turn, counted from zero. It is -1 before the first turn.
   */
  private readonly currentSeat = signal(-1);

  /**
   * The players whose phones can be reached right now.
   */
  readonly presentPlayers = computed(() => this.seats().filter((player) => player.isConnected()));

  /**
   * The person who has the turn, or `null` before the first turn.
   */
  readonly currentPlayer = computed<Player | null>(() => this.seats()[this.currentSeat()] ?? null);

  /**
   * Gives a person a seat. Somebody who already has one (for example because their phone lost the
   * connection for a moment) gets the same seat back and keeps their place in the order.
   *
   * @param id Unique text that identifies the person.
   * @param name Name to show to the other players.
   */
  welcome(id: string, name: string): void {
    const knownPlayer = this.find(id);
    if (knownPlayer) {
      knownPlayer.comeBack(name);
    } else {
      this.seats.update((seats) => [...seats, new Player(id, name)]);
    }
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
   * Gives the turn to the next person in the circle and skips everybody whose phone cannot be
   * reached.
   */
  passTurn(): void {
    const seats = this.seats();
    for (let step = 1; step <= seats.length; step++) {
      const candidate = (this.currentSeat() + step) % seats.length;
      if (seats[candidate].isConnected()) {
        this.currentSeat.set(candidate);
        return;
      }
    }
  }
}
