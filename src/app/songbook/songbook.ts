import { Song } from './song';

/**
 * Everything needed to play one game: a title and a list of songs. The years, genres and tags of
 * the songs decide which categories the players can choose from.
 *
 * A songbook starts its life as a JSON file (a plain text file with a fixed structure) that anybody
 * can write. The `SongbookReader` turns such a file into this object.
 */
export interface Songbook {
  /**
   * Name of the game, for example "Birthday party".
   */
  readonly title: string;

  /**
   * All songs that can be played. There is always at least one.
   */
  readonly songs: readonly Song[];
}
