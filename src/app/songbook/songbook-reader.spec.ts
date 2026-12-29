import { SongbookError } from './songbook-error';
import { SongbookReader } from './songbook-reader';

/**
 * Reads a songbook that is expected to be faulty and returns the reported problems.
 */
function findProblems(content: unknown): readonly string[] {
  try {
    new SongbookReader().read(typeof content === 'string' ? content : JSON.stringify(content));
  } catch (error) {
    if (error instanceof SongbookError) {
      return error.problems;
    }
    throw error;
  }
  return [];
}

describe('SongbookReader', () => {
  const song = {
    title: ' Take On Me ',
    artist: 'a-ha',
    youtubeUrl: 'https://youtu.be/djV11Xbc914',
    year: 1985,
  };

  it('reads a complete songbook', () => {
    const text = JSON.stringify({ title: 'Party', categories: [{ name: '80s', songs: [song] }] });

    expect(new SongbookReader().read(text)).toEqual({
      title: 'Party',
      categories: [
        {
          name: '80s',
          songs: [
            {
              title: 'Take On Me',
              artist: 'a-ha',
              youtubeVideoId: 'djV11Xbc914',
              startAtSeconds: 0,
              year: 1985,
              album: undefined,
            },
          ],
        },
      ],
    });
  });

  it.each([
    [{ startAt: '1:05' }, 65],
    [{ startAtSeconds: 30 }, 30],
    [{ startAt: '1:05', startAtSeconds: 30 }, 65],
    [{}, 0],
  ])('reads where a song with %o starts', (start, seconds) => {
    const songs = [{ ...song, ...start }];
    const text = JSON.stringify({ title: 'Party', categories: [{ name: '80s', songs }] });
    const songbook = new SongbookReader().read(text);
    expect(songbook.categories[0].songs[0].startAtSeconds).toBe(seconds);
  });

  it.each(['65', '1:75', 65, null])('explains that %o is not a timestamp', (startAt) => {
    const categories = [{ name: '80s', songs: [{ ...song, startAt }] }];
    expect(findProblems({ title: 'Party', categories })).toEqual([
      'Category 1, song 1 has a "startAt" that is not a timestamp like "1:05".',
    ]);
  });

  it('explains that a file is not JSON', () => {
    expect(findProblems('{ title: ')).toEqual([
      expect.stringContaining('The file is not valid JSON.'),
    ]);
  });

  it('lists every problem together with its place', () => {
    const problems = findProblems({
      categories: [
        { name: '80s', songs: [{ ...song, artist: '', year: '1985' }] },
        { name: '80s', songs: [{ ...song, youtubeUrl: 'https://example.com' }] },
        { name: '90s', songs: [] },
        'not a category',
      ],
    });

    expect(problems).toEqual([
      'The songbook needs "title", a text that is not empty.',
      'Category 1, song 1 needs "artist", a text that is not empty.',
      'Category 1, song 1 has a "year" that is not a whole number of zero or more.',
      'Category 2, song 1 has a "youtubeUrl" that is not a link to a YouTube video.',
      'Category 3 needs "songs", a list with at least one entry.',
      'Category 4 must be an object in curly brackets.',
      'Category 4 needs "name", a text that is not empty.',
      'Category 4 needs "songs", a list with at least one entry.',
      'The category name "80s" is used more than once.',
    ]);
  });
});
