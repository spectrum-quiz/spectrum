import { sortIntoCategories } from './category';
import { Song } from './song';

describe('sortIntoCategories', () => {
  /**
   * Creates a song. Everything that matters for its categories can be changed.
   */
  function createSong(
    title: string,
    changes: Partial<Pick<Song, 'year' | 'genres' | 'tags'>>,
  ): Song {
    const youtubeVideoId = `video-${title}`;
    return {
      title,
      artist: 'Artist',
      youtubeVideoId,
      startAtSeconds: 0,
      genres: [],
      tags: [],
      ...changes,
    };
  }

  /**
   * Sorts songs into categories and describes each of them in one line, for example "genres: Rock
   * (A, B)".
   */
  function sort(...songs: Song[]): string[] {
    return sortIntoCategories(songs).map(
      ({ name, section, songs }) =>
        `${section}: ${name} (${songs.map(({ title }) => title).join(', ')})`,
    );
  }

  it('sorts songs by their years, genres and tags', () => {
    expect(
      sort(
        createSong('A', { year: 1985, genres: ['Pop', 'Rock'], tags: ['Movies'] }),
        createSong('B', { genres: ['Rock'] }),
      ),
    ).toEqual([
      'decades: 80s (A)',
      'genres: Rock (A, B)',
      'genres: Pop (A)',
      'specials: Movies (A)',
    ]);
  });

  it('sorts decades by time, and everything else by the number of songs', () => {
    expect(
      sort(
        createSong('A', { year: 2021, genres: ['Disco'], tags: ['Duets'] }),
        createSong('B', { year: 1993, genres: ['Soul'], tags: ['Ballads'] }),
        createSong('C', { year: 2024, genres: ['Soul'], tags: ['Ballads'] }),
      ),
    ).toEqual([
      'decades: 90s (B)',
      'decades: 2020s (A, C)',
      'genres: Soul (B, C)',
      'genres: Disco (A)',
      'specials: Ballads (B, C)',
      'specials: Duets (A)',
    ]);
  });

  it('ignores differences in capital letters', () => {
    expect(
      sort(createSong('A', { genres: ['Hip Hop'] }), createSong('B', { genres: ['hip hop'] })),
    ).toEqual(['genres: Hip Hop (A, B)']);
  });

  it('never gives two categories the same name', () => {
    expect(
      sort(
        createSong('A', { year: 1985, tags: ['80s', 'Pop'] }),
        createSong('B', { genres: ['Pop'], tags: ['80s'] }),
      ),
    ).toEqual(['decades: 80s (A, B)', 'genres: Pop (B, A)']);
  });
});
