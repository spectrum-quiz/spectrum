import defaultSongbook from '../../../public/songbooks/default.json';
import instrumentalSongbook from '../../../public/songbooks/instrumentals.json';
import { sortIntoCategories } from './category';
import { Song, withoutRepetitions } from './song';
import { SongbookReader } from './songbook-reader';
import { SongbookShelf } from './songbook-shelf';

describe('SongbookShelf', () => {
  const files: Record<string, unknown> = {
    'songbooks/default.json': defaultSongbook,
    'songbooks/instrumentals.json': instrumentalSongbook,
  };

  beforeEach(() => {
    vi.stubGlobal('fetch', (address: string) =>
      Promise.resolve(
        address in files
          ? new Response(JSON.stringify(files[address]))
          : new Response('Not found', { status: 404 }),
      ),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it('contains only songbooks without mistakes, each with the title that is on its spine', async () => {
    const shelf = new SongbookShelf();
    for (const { address, title } of shelf.songbooks) {
      expect((await shelf.take(address)).title).toBe(title);
    }
  });

  it('reports a songbook that cannot be downloaded', async () => {
    await expect(new SongbookShelf().take('songbooks/lost.json')).rejects.toThrow('lost.json');
  });

  describe('songbooks', () => {
    const reader = new SongbookReader();
    const original = reader.read(JSON.stringify(defaultSongbook));
    const instrumental = reader.read(JSON.stringify(instrumentalSongbook));

    it('contain the same songs with the same genres and tags, but with other videos', () => {
      const describeSong = ({ title, artist, year, album, genres, tags }: Song) => ({
        title,
        artist,
        year,
        album,
        genres,
        tags,
      });
      expect(instrumental.songs.map(describeSong)).toEqual(original.songs.map(describeSong));
      original.songs.forEach(({ youtubeVideoId }, index) =>
        expect(instrumental.songs[index].youtubeVideoId).not.toBe(youtubeVideoId),
      );
    });

    it('are sorted by the year in which the songs came out', () => {
      const years = original.songs.map(({ year }) => Number(year));
      expect(years).toEqual([...years].sort((earlier, later) => earlier - later));
    });

    it('contain every song only once', () => {
      for (const { songs } of [original, instrumental]) {
        const unique = new Set(withoutRepetitions(songs));
        const repeated = songs.filter((song) => !unique.has(song));
        expect(repeated.map(({ title }) => title)).toEqual([]);
      }
    });

    it('have enough songs in every category for several rounds', () => {
      for (const { name, songs } of sortIntoCategories(original.songs)) {
        expect(songs.length, name).toBeGreaterThanOrEqual(50);
      }
    });
  });
});
