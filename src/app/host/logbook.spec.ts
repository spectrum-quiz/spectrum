import { TestBed } from '@angular/core/testing';
import { GameNotes, Logbook } from './logbook';

describe('Logbook', () => {
  const notes: GameNotes = {
    roomKey: { code: 'KQTB', secret: 'secret' },
    songbook: null,
    rules: { rounds: 10, songsPerCategory: 1, answerSeconds: 10, isStealingAllowed: true },
    players: {
      players: [],
      turns: [],
      appointedLeaderId: null,
      teams: { entryCount: 0, teams: [] },
    },
    quiz: null,
  };
  let reservations: Set<string>;

  beforeEach(() => {
    reservations = new Set();
    const locks = {
      request: (name: string, _: LockOptions, callback: () => Promise<void>) => {
        if (reservations.has(name)) {
          return Promise.reject(new Error('Another tab uses it.'));
        }
        reservations.add(name);
        return callback();
      },
    };
    Object.defineProperty(navigator, 'locks', { value: locks, configurable: true });
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'locks');
  });

  /**
   * Opens the logbook of a page that was just loaded.
   */
  function loadPage(): Logbook {
    return TestBed.runInInjectionContext(() => new Logbook());
  }

  it('is empty at first', async () => {
    expect(await loadPage().open()).toBeNull();
  });

  it('remembers the latest entry when the page is reloaded', async () => {
    const logbook = loadPage();
    await logbook.open();
    logbook.write({ ...notes, songbook: { title: 'Old', songs: [] } });
    logbook.write(notes);
    reservations.clear();
    expect(await loadPage().open()).toEqual(notes);
  });

  it('can be opened several times by the same page', async () => {
    const logbook = loadPage();
    await logbook.open();
    logbook.write(notes);
    expect(await logbook.open()).toEqual(notes);
  });

  it('is not shared with a duplicated tab', async () => {
    const original = loadPage();
    await original.open();
    original.write(notes);
    expect(await loadPage().open()).toBeNull();
  });

  it('ignores entries it does not understand', async () => {
    for (const entry of [
      'nonsense',
      '{}',
      'null',
      JSON.stringify({ version: 0, id: 'x', notes }),
    ]) {
      sessionStorage.setItem('spectrum-game', entry);
      expect(await loadPage().open()).toBeNull();
    }
  });

  it('does without an entry if the browser has no room for it', async () => {
    const logbook = loadPage();
    await logbook.open();
    logbook.write(notes);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    logbook.write(notes);
    expect(sessionStorage.length).toBe(0);
  });
});
