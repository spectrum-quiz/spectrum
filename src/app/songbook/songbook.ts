import { Category } from './category';

/**
 * Everything needed to play one game: a title and a list of categories filled with songs.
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
   * The categories players can choose from. There is always at least one.
   */
  readonly categories: readonly Category[];
}
