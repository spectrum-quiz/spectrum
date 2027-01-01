import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SongbookReader } from '../../songbook/songbook-reader';
import { exampleSongbook } from './example-songbook';
import { songEntries } from './song-entries';
import { SongbookGuide } from './songbook-guide';

describe('SongbookGuide', () => {
  it('offers an example without mistakes', () => {
    expect(new SongbookReader().read(exampleSongbook).songs).toHaveLength(3);
  });

  it('explains lines that really appear in the example', () => {
    for (const { sample } of songEntries) {
      expect(exampleSongbook).toContain(sample);
    }
  });

  it('shows the categories that result from the tags of the example', async () => {
    TestBed.configureTestingModule({ imports: [SongbookGuide], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(SongbookGuide);
    await fixture.whenStable();
    const categories = (fixture.nativeElement as HTMLElement).querySelector('app-category-picker');
    expect(categories?.textContent).toMatch(/80s pop\s*2 songs.*Sing along\s*2 songs/s);
  });
});
