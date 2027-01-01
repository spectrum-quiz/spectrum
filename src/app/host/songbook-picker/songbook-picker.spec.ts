import { signal, twoWayBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Songbook } from '../../songbook/songbook';
import { SongbookShelf } from '../../songbook/songbook-shelf';
import { SongbookPicker } from './songbook-picker';

describe('SongbookPicker', () => {
  const take = vi.fn<SongbookShelf['take']>();
  const songbook = signal<Songbook | null>(null);
  let element: HTMLElement;
  let render: () => Promise<unknown>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    songbook.set(null);
    take.mockReset();
    take.mockImplementation((address) => Promise.resolve({ title: address, songs: [] }));
    vi.spyOn(TestBed.inject(SongbookShelf), 'take').mockImplementation(take);
  });

  /**
   * Shows the picker and waits until it has loaded everything.
   */
  async function openPicker(): Promise<void> {
    const fixture = TestBed.createComponent(SongbookPicker, {
      bindings: [twoWayBinding('songbook', songbook)],
    });
    element = fixture.nativeElement as HTMLElement;
    render = () => fixture.whenStable();
    await render();
    await render();
  }

  /**
   * Presses the first button that contains a text.
   */
  async function press(text: string): Promise<void> {
    const buttons = Array.from(element.querySelectorAll('button'));
    buttons.find((button) => button.textContent?.includes(text))?.click();
    await render();
    await render();
  }

  it('selects the default songbook, so that a game can start right away', async () => {
    await openPicker();
    expect(songbook()?.title).toBe('songbooks/default.json');
    expect(element.textContent).toContain('songbooks/default.json');
  });

  it('keeps the songbook of the last game', async () => {
    songbook.set({ title: 'Birthday party', songs: [] });
    await openPicker();
    expect(songbook()?.title).toBe('Birthday party');
    expect(take).not.toHaveBeenCalled();
  });

  it('offers the other songbooks on the shelf', async () => {
    await openPicker();
    await press('Change');
    expect(songbook()).toBeNull();
    await press('instrumentals');
    expect(songbook()?.title).toBe('songbooks/instrumentals.json');
  });

  it('explains that a songbook could not be downloaded', async () => {
    take.mockRejectedValue(new Error('offline'));
    await openPicker();
    expect(songbook()).toBeNull();
    expect(element.textContent).toContain('Check your internet connection');
    expect(element.textContent).toContain('Open your own songbook');
  });
});
