import { Song, isSameSong, withoutRepetitions } from './song';

describe('Song', () => {
  const africa = createSong('Africa', 'Toto', 'video-1');
  const sameVideo = createSong('Africa (live)', 'Toto', 'video-1');
  const sameName = createSong('AFRICA', 'toto', 'video-2');
  const cover = createSong('Africa', 'Weezer', 'video-3');

  /**
   * Creates a song.
   */
  function createSong(title: string, artist: string, youtubeVideoId: string): Song {
    return { title, artist, youtubeVideoId, startAtSeconds: 0, genres: ['Rock'], tags: [] };
  }

  it('is the same if the video or the name is the same', () => {
    expect(isSameSong(africa, sameVideo)).toBe(true);
    expect(isSameSong(africa, sameName)).toBe(true);
    expect(isSameSong(africa, cover)).toBe(false);
  });

  it('stays in a list only once', () => {
    expect(withoutRepetitions([africa, sameVideo, cover, sameName])).toEqual([africa, cover]);
  });
});
