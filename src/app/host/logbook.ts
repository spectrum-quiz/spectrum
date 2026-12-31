import { DOCUMENT, Injectable, inject } from '@angular/core';
import { HouseRules } from '../quiz/house-rules';
import { PlayerCircleNotes } from '../quiz/player-circle-notes';
import { QuizNotes } from '../quiz/quiz-notes';
import { createRandomText } from '../room/random-text';
import { RoomKey } from '../room/room-key';
import { reserveForTab } from '../room/tab-reservation';
import { Songbook } from '../songbook/songbook';

/**
 * Everything the host screen has to remember to continue after its page was reloaded.
 *
 * Whenever this structure or anything inside of it changes, increase the {@link notesVersion}.
 */
export interface GameNotes {
  /**
   * Opens the same room again, so that the phones find their way back.
   */
  readonly roomKey: RoomKey;

  /**
   * The selected songs, or `null` if none have been selected yet.
   */
  readonly songbook: Songbook | null;

  /**
   * The rules the host has set for the next game.
   */
  readonly rules: HouseRules;

  /**
   * Everybody who takes part, and their teams.
   */
  readonly players: PlayerCircleNotes;

  /**
   * The running game, or `null` if there is none.
   */
  readonly quiz: QuizNotes | null;
}

/**
 * One entry of the logbook, in the form in which the browser keeps it.
 */
interface LogbookEntry {
  /**
   * The {@link notesVersion} of the app that wrote the entry.
   */
  readonly version: number;

  /**
   * Unique text that identifies the logbook.
   */
  readonly id: string;

  /**
   * The state of the game.
   */
  readonly notes: GameNotes;
}

/**
 * Says how the {@link GameNotes} are structured. If somebody reloads the page right after a new
 * version of the app was published, the app might not understand the old notes anymore. It ignores
 * them if they have another version.
 */
const notesVersion = 2;

/**
 * Name of the entry in the browser's memory that contains the notes.
 */
const entryName = 'spectrum-game';

/**
 * Characters that may appear in the id of a logbook.
 */
const idCharacters = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Number of characters in the id of a logbook. It is long enough that no two are ever the same.
 */
const idLength = 20;

/**
 * The book in which the quizmaster writes down the state of the game, so that it can go on after an
 * interruption. It only contains the latest entry.
 *
 * The browser keeps the book until the tab is closed. It survives when the page is reloaded.
 */
@Injectable({ providedIn: 'root' })
export class Logbook {
  /**
   * The browser window. Its `sessionStorage` is a memory that only this tab can access.
   */
  private readonly window = inject(DOCUMENT).defaultView!;

  /**
   * Unique text that identifies the logbook. It is empty until the book was opened for the first
   * time.
   */
  private id = '';

  /**
   * Opens the book and looks for an entry. An entry is ignored if another browser tab is already
   * using it, which happens when somebody duplicates the tab of a running game.
   *
   * @returns The latest entry, or `null` if there is none.
   */
  async open(): Promise<GameNotes | null> {
    const entry = this.read();
    if (entry && (await this.claim(entry.id))) {
      return entry.notes;
    }

    await this.claim(this.id || createRandomText(idCharacters, idLength));
    return null;
  }

  /**
   * Replaces the entry with a new one. If the browser has no room for it, the game simply goes on
   * without a logbook.
   *
   * @param notes The state of the game.
   */
  write(notes: GameNotes): void {
    const entry: LogbookEntry = { version: notesVersion, id: this.id, notes };
    try {
      this.window.sessionStorage.setItem(entryName, JSON.stringify(entry));
    } catch {
      this.erase();
    }
  }

  /**
   * Removes the entry, because an outdated one would be worse than none.
   */
  private erase(): void {
    try {
      this.window.sessionStorage.removeItem(entryName);
    } catch {
      // The browser does not allow this website to remember anything, so there is no entry.
    }
  }

  /**
   * Looks up the latest entry.
   *
   * @returns The entry, or `null` if there is none that this version of the app understands.
   */
  private read(): LogbookEntry | null {
    try {
      const text = this.window.sessionStorage.getItem(entryName);
      const entry = text ? (JSON.parse(text) as LogbookEntry) : null;
      return entry?.version === notesVersion ? entry : null;
    } catch {
      return null;
    }
  }

  /**
   * Makes a logbook the one of this tab.
   *
   * @param id Unique text that identifies the logbook.
   * @returns Whether it worked. It fails if another tab uses the same logbook.
   */
  private async claim(id: string): Promise<boolean> {
    const isMine = id === this.id || (await reserveForTab(this.window, id));
    if (isMine) {
      this.id = id;
    }
    return isMine;
  }
}
