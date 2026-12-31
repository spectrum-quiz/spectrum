import { sortIntoCategories } from './category';
import { Song } from './song';

describe('sortIntoCategories', () => {
  /**
   * Creates a song that carries some tags.
   */
  function createSong(title: string, ...tags: string[]): Song {
    return { title, artist: 'Artist', youtubeVideoId: `video-${title}`, startAtSeconds: 0, tags };
  }

  /**
   * Sorts songs into categories and describes the result only by names and titles.
   */
  function sort(...songs: Song[]): Record<string, string[]> {
    return Object.fromEntries(
      sortIntoCategories(songs).map(({ name, songs }) => [name, songs.map(({ title }) => title)]),
    );
  }

  it('puts a song into the category of each of its tags', () => {
    expect(sort(createSong('A', '80s', 'Rock'), createSong('B', 'Rock'))).toEqual({
      '80s': ['A'],
      Rock: ['A', 'B'],
    });
  });

  it('keeps the order in which the tags are used for the first time', () => {
    const songs = [createSong('A', 'Rock', '80s'), createSong('B', 'Disco', 'Rock')];
    expect(Object.keys(sort(...songs))).toEqual(['Rock', '80s', 'Disco']);
  });

  it('ignores differences in capital letters', () => {
    expect(sort(createSong('A', 'Hip Hop'), createSong('B', 'hip hop'))).toEqual({
      'Hip Hop': ['A', 'B'],
    });
  });
});
