import { Song } from '../songbook/song';
import { SongDeck } from './song-deck';

describe('SongDeck', () => {
  const africa = createSong('Africa', 'Toto', 'video-1');
  const rosanna = createSong('Rosanna', 'Toto', 'video-2');

  /**
   * Creates a song.
   */
  function createSong(title: string, artist: string, youtubeVideoId: string): Song {
    return { title, artist, youtubeVideoId, startAtSeconds: 0, genres: ['Rock'], tags: [] };
  }

  /**
   * Creates a deck for the category "Rock".
   */
  function createDeck(...songs: Song[]): SongDeck {
    return new SongDeck({ name: 'Rock', section: 'genres', songs });
  }

  it('hands out every song once', () => {
    const deck = createDeck(africa, rosanna);
    const titles = [deck.draw(), deck.draw()].map((song) => song?.title);
    expect(titles.sort()).toEqual(['Africa', 'Rosanna']);
    expect(deck.draw()).toBeNull();
  });

  it('contains a song only once, even if the songbook lists it several times', () => {
    const sameVideo = createSong('Africa (live)', 'Toto', 'video-1');
    const sameName = createSong('AFRICA', 'toto', 'video-3');
    const deck = createDeck(africa, sameVideo, sameName, rosanna);
    expect(deck.songsLeft()).toBe(2);
  });

  it('keeps songs with the same title from different artists', () => {
    const cover = createSong('Africa', 'Weezer', 'video-4');
    expect(createDeck(africa, cover).songsLeft()).toBe(2);
  });

  it('removes a song that was played elsewhere', () => {
    const deck = createDeck(africa, rosanna);
    deck.remove(africa);
    expect(deck.draw()?.title).toBe('Rosanna');
    expect(deck.songsLeft()).toBe(0);
  });
});
