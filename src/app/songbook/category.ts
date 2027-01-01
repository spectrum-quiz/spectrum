import { nameDecade } from './decade';
import { Song } from './song';

/**
 * The kinds of categories, in the order in which the players see them.
 *
 * - `decades`: songs from the same ten years. They result from the years of the songs.
 * - `genres`: songs of the same style. They result from the genres of the songs.
 * - `specials`: songs that have anything else in common. They result from the tags of the songs.
 */
export const categorySections = ['decades', 'genres', 'specials'] as const;

/**
 * One of the {@link categorySections}.
 */
export type CategorySection = (typeof categorySections)[number];

/**
 * A named group of songs that belong together, for example "Rock & Metal". Players pick one each
 * round. A song can belong to several categories.
 */
export interface Category {
  /**
   * Text shown to the players. No two categories in the same songbook share a name, not even if
   * they are in different sections.
   */
  readonly name: string;

  /**
   * What the songs have in common.
   */
  readonly section: CategorySection;

  /**
   * All songs that can be played when somebody picks this category. There is always at least one.
   */
  readonly songs: readonly Song[];
}

/**
 * Sorts songs into categories by their years, genres and tags.
 *
 * @param songs The songs of a songbook.
 * @returns The categories, one section after the other. Decades are sorted by time. Genres and
 *   specials begin with the category that has the most songs. Names that differ only in capital
 *   letters end up in the same category, which is named after the first one.
 */
export function sortIntoCategories(songs: readonly Song[]): readonly Category[] {
  const categories = new Map<string, { name: string; section: CategorySection; songs: Song[] }>();
  for (const section of categorySections) {
    for (const song of songs) {
      for (const name of namesInSection(song, section)) {
        const key = name.toLowerCase();
        const category = categories.get(key) ?? { name, section, songs: [] };
        if (!category.songs.includes(song)) {
          category.songs.push(song);
        }
        categories.set(key, category);
      }
    }
  }

  return categorySections.flatMap((section) =>
    [...categories.values()]
      .filter((category) => category.section === section)
      .sort((one, other) =>
        section === 'decades'
          ? Number(one.songs[0].year) - Number(other.songs[0].year)
          : other.songs.length - one.songs.length,
      ),
  );
}

/**
 * Looks up to which categories of a section a song belongs.
 *
 * @param song The song to sort.
 * @param section The kind of categories to look for.
 * @returns The names of the categories. The list can be empty.
 */
function namesInSection(song: Song, section: CategorySection): readonly string[] {
  switch (section) {
    case 'decades': {
      const decade = nameDecade(song.year);
      return decade ? [decade] : [];
    }
    case 'genres':
      return song.genres;
    case 'specials':
      return song.tags;
  }
}
