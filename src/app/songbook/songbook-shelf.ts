import { Injectable } from '@angular/core';
import { Songbook } from './songbook';
import { SongbookReader } from './songbook-reader';

/**
 * What can be seen of a songbook while it is still standing on the shelf.
 */
export interface BookSpine {
  /**
   * Where the file of the songbook is stored, seen from the start page.
   */
  readonly address: string;

  /**
   * Name of the songbook, for example "World hits".
   */
  readonly title: string;

  /**
   * One short line that says what is special about it.
   */
  readonly description: string;
}

/**
 * The shelf with the songbooks that come with the app, so that nobody has to write their own before
 * the first game. The songbooks are only downloaded when somebody takes them off the shelf.
 */
@Injectable({ providedIn: 'root' })
export class SongbookShelf {
  /**
   * The songbook that is used as long as the host does not select another one.
   */
  readonly defaultSongbook: BookSpine = {
    address: 'songbooks/default.json',
    title: 'World hits',
    description: 'Songs that everybody knows, with their music videos',
  };

  /**
   * All songbooks on the shelf. The instrumental one contains the same songs as the default one.
   */
  readonly songbooks: readonly BookSpine[] = [
    this.defaultSongbook,
    {
      address: 'songbooks/instrumentals.json',
      title: 'World hits: instrumentals',
      description: 'The same songs, but nobody sings',
    },
  ];

  /**
   * Takes a songbook off the shelf and opens it.
   *
   * @param address The address of one of the {@link songbooks}.
   * @returns The songbook, ready to be played.
   * @throws If the songbook could not be downloaded.
   */
  async take(address: string): Promise<Songbook> {
    const response = await fetch(address);
    if (!response.ok) {
      throw new Error(`The songbook ${address} could not be downloaded.`);
    }
    return new SongbookReader().read(await response.text());
  }
}
