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
    genres: ['Pop', ' Synth-pop '],
    tags: ['One-hit wonders'],
  };

  it('reads a complete songbook', () => {
    const text = JSON.stringify({ title: 'Party', songs: [song] });

    expect(new SongbookReader().read(text)).toEqual({
      title: 'Party',
      songs: [
        {
          title: 'Take On Me',
          artist: 'a-ha',
          youtubeVideoId: 'djV11Xbc914',
          startAtSeconds: 0,
          genres: ['Pop', 'Synth-pop'],
          tags: ['One-hit wonders'],
          year: 1985,
          album: undefined,
        },
      ],
    });
  });

  it.each(['genres', 'tags'] as const)('keeps repeated %s only once', (key) => {
    const songs = [{ ...song, [key]: ['Pop', 'Disco', 'pop '] }];
    const songbook = new SongbookReader().read(JSON.stringify({ title: 'Party', songs }));
    expect(songbook.songs[0][key]).toEqual(['Pop', 'Disco']);
  });

  it.each(['genres', 'tags'] as const)('accepts a song without %s', (key) => {
    const songs = [{ ...song, [key]: undefined }];
    const songbook = new SongbookReader().read(JSON.stringify({ title: 'Party', songs }));
    expect(songbook.songs[0][key]).toEqual([]);
  });

  it.each([
    [{ startAt: '1:05' }, 65],
    [{ startAtSeconds: 30 }, 30],
    [{ startAt: '1:05', startAtSeconds: 30 }, 65],
    [{}, 0],
  ])('reads where a song with %o starts', (start, seconds) => {
    const songs = [{ ...song, ...start }];
    const songbook = new SongbookReader().read(JSON.stringify({ title: 'Party', songs }));
    expect(songbook.songs[0].startAtSeconds).toBe(seconds);
  });

  it.each(['65', '1:75', 65, null])('explains that %o is not a timestamp', (startAt) => {
    expect(findProblems({ title: 'Party', songs: [{ ...song, startAt }] })).toEqual([
      'Song 1 has a "startAt" that is not a timestamp like "1:05".',
    ]);
  });

  it('explains that a file is not JSON', () => {
    expect(findProblems('{ title: ')).toEqual([
      expect.stringContaining('The file is not valid JSON.'),
    ]);
  });

  it('lists every problem together with its place', () => {
    const problems = findProblems({
      songs: [
        { ...song, artist: '', year: '1985' },
        { ...song, youtubeUrl: 'https://example.com', tags: ['Party', ' ', 90] },
        { ...song, genres: [], tags: undefined },
        { ...song, genres: 'Pop' },
        'not a song',
      ],
    });

    expect(problems).toEqual([
      'The songbook needs "title", a text that is not empty.',
      'Song 1 needs "artist", a text that is not empty.',
      'Song 1 has a "year" that is not a whole number of zero or more.',
      'Song 2 has a "youtubeUrl" that is not a link to a YouTube video.',
      'Song 2 has an entry in "tags" that is not a text or that is empty.',
      'Song 2 has an entry in "tags" that is not a text or that is empty.',
      'Song 3 needs "genres" or "tags", a list with at least one entry.',
      'Song 4 has "genres" that are not a list in square brackets.',
      'Song 5 must be an object in curly brackets.',
      'Song 5 needs "title", a text that is not empty.',
      'Song 5 needs "artist", a text that is not empty.',
      'Song 5 needs "youtubeUrl", a text that is not empty.',
      'Song 5 needs "genres" or "tags", a list with at least one entry.',
    ]);
  });

  it('needs at least one song', () => {
    expect(findProblems({ title: 'Party', songs: [] })).toEqual([
      'The songbook needs "songs", a list with at least one entry.',
    ]);
  });
});
