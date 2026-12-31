import { Song } from './song';

/**
 * A named group of songs that belong together, for example "Hits of the 80s". Players pick one each
 * round. A song can belong to several categories.
 */
export interface Category {
  /**
   * Text shown to the players. No two categories in the same songbook share a name.
   */
  readonly name: string;

  /**
   * All songs that can be played when somebody picks this category. There is always at least one.
   */
  readonly songs: readonly Song[];
}

/**
 * Sorts songs by their tags. Every tag becomes a category with all songs that carry it.
 *
 * @param songs The songs of a songbook.
 * @returns The categories in the order in which their tags are used for the first time. Tags that
 *   differ only in capital letters end up in the same category, which is named after the first one.
 */
export function sortIntoCategories(songs: readonly Song[]): readonly Category[] {
  const categories = new Map<string, { name: string; songs: Song[] }>();
  for (const song of songs) {
    for (const tag of song.tags) {
      const key = tag.toLowerCase();
      const category = categories.get(key) ?? { name: tag, songs: [] };
      category.songs.push(song);
      categories.set(key, category);
    }
  }
  return [...categories.values()];
}
