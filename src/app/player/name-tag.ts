import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { createRandomText } from '../room/random-text';

/**
 * Characters that may appear in the id of a player.
 */
const idCharacters = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Number of characters in the id of a player. It is long enough that no two players ever get the
 * same.
 */
const idLength = 20;

/**
 * Milliseconds to wait until an id becomes free. After a page was reloaded, it takes a moment until
 * the browser has cleaned up the old page and cancelled its reservation.
 */
const reservationTimeout = 2000;

/**
 * Name of the entry in the browser's memory that contains the id of the player.
 */
const idEntry = 'spectrum-player-id';

/**
 * Name of the entry in the browser's memory that contains the name of the player.
 */
const nameEntry = 'spectrum-player-name';

/**
 * The name tag a player wears: it says who they are, even after the page was reloaded.
 */
@Injectable({ providedIn: 'root' })
export class NameTag {
  /**
   * The browser window, which offers two kinds of memory. One of them (`sessionStorage`) is wiped
   * when the browser tab is closed, the other one (`localStorage`) is kept.
   */
  private readonly window = inject(DOCUMENT).defaultView!;

  /**
   * The id as a changeable value. Only the name tag itself may change it.
   */
  private readonly currentId = signal(this.readOrCreateId());

  /**
   * Unique text that identifies the player. It stays the same until the browser tab is closed, so a
   * player who reloads the page during a game gets their seat back.
   */
  readonly id = this.currentId.asReadonly();

  /**
   * The name as a changeable value. Only the name tag itself may change it.
   */
  private readonly currentName = signal(this.recallName());

  /**
   * Name of the player. Before the player has entered one, it is the name that was used the last
   * time on this device, or an empty text if there is none.
   */
  readonly name = this.currentName.asReadonly();

  /**
   * The search for an id that no other browser tab uses. It starts as soon as the page is opened,
   * so that it is usually over before the player has filled in the form.
   */
  private readonly reservation = this.reserveId();

  /**
   * Waits until it is certain that no other browser tab uses the same id. The {@link id} may change
   * until then, so call this before the player enters a room.
   *
   * @returns The final id of the player.
   */
  async confirmId(): Promise<string> {
    await this.reservation;
    return this.id();
  }

  /**
   * Writes a name on the tag and remembers it, so that the player does not have to type it again
   * next time.
   *
   * All browser tabs share one memory, the `localStorage`. If several people play in different tabs
   * of the same browser, it only contains the name of the last one. The name is therefore also kept
   * in the memory of this tab.
   *
   * @param name The name of the player.
   */
  writeName(name: string): void {
    this.currentName.set(name);
    this.window.sessionStorage.setItem(nameEntry, name);
    this.window.localStorage.setItem(nameEntry, name);
  }

  /**
   * Looks up which name was used in this tab, or else on this device.
   *
   * @returns The name, or an empty text if nobody has entered one yet.
   */
  private recallName(): string {
    const { sessionStorage, localStorage } = this.window;
    return sessionStorage.getItem(nameEntry) ?? localStorage.getItem(nameEntry) ?? '';
  }

  /**
   * Looks up the id of the player and makes up a new one if there is none.
   *
   * @returns The id.
   */
  private readOrCreateId(): string {
    return this.window.sessionStorage.getItem(idEntry) ?? this.createId();
  }

  /**
   * Makes up a new id and remembers it.
   *
   * @returns The new id.
   */
  private createId(): string {
    const id = createRandomText(idCharacters, idLength);
    this.window.sessionStorage.setItem(idEntry, id);
    return id;
  }

  /**
   * Reserves the id of the player and replaces it if another browser tab already uses it.
   *
   * When somebody duplicates a tab, the browser copies its memory including the id. Both tabs would
   * then claim to be the same player and push each other out of the room again and again. The tab
   * that comes second therefore gets a new id.
   */
  private async reserveId(): Promise<void> {
    while (!(await this.tryToReserve(this.id()))) {
      this.currentId.set(this.createId());
    }
  }

  /**
   * Reserves an id for this browser tab. The browser cancels the reservation when the tab is
   * closed.
   *
   * @param id The id to reserve.
   * @returns Whether it worked. It fails if another tab keeps the same id reserved. Browsers that
   *   do not support reservations always agree.
   */
  private tryToReserve(id: string): Promise<boolean> {
    const locks: LockManager | undefined = this.window.navigator.locks;
    if (!locks) {
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      const signal = AbortSignal.timeout(reservationTimeout);
      locks
        .request(id, { signal }, () => {
          resolve(true);
          // The browser keeps the reservation until this promise is fulfilled, which never happens.
          return new Promise<void>(() => undefined);
        })
        .catch(() => resolve(false));
    });
  }
}
