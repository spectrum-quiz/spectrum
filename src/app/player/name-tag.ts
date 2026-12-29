import { DOCUMENT, Injectable, inject } from '@angular/core';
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
   * Unique text that identifies the player. It stays the same until the browser tab is closed, so a
   * player who reloads the page during a game gets their seat back.
   */
  readonly id = this.readOrCreateId();

  /**
   * Reads the name the player used the last time.
   *
   * @returns The name, or an empty text if the player is here for the first time.
   */
  readName(): string {
    return this.window.localStorage.getItem(nameEntry) ?? '';
  }

  /**
   * Remembers the name of the player, so that they do not have to type it again next time.
   *
   * @param name The name to remember.
   */
  writeName(name: string): void {
    this.window.localStorage.setItem(nameEntry, name);
  }

  /**
   * Looks up the id of the player and makes up a new one if there is none.
   *
   * @returns The id.
   */
  private readOrCreateId(): string {
    const memory = this.window.sessionStorage;
    const id = memory.getItem(idEntry) ?? createRandomText(idCharacters, idLength);
    memory.setItem(idEntry, id);
    return id;
  }
}
