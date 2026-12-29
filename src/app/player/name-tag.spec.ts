import { TestBed } from '@angular/core/testing';
import { NameTag } from './name-tag';

describe('NameTag', () => {
  let reservations: Map<string, Promise<unknown>>;

  beforeEach(() => {
    vi.useFakeTimers();
    reservations = new Map();
    const locks = {
      request: async (id: string, options: LockOptions, callback: () => Promise<unknown>) => {
        while (reservations.has(id)) {
          await new Promise((resolve) => setTimeout(resolve, 5));
          options.signal?.throwIfAborted();
        }
        reservations.set(id, callback());
      },
    };
    Object.defineProperty(navigator, 'locks', { value: locks, configurable: true });
    vi.spyOn(AbortSignal, 'timeout').mockImplementation(() => {
      const controller = new AbortController();
      setTimeout(() => controller.abort(), 50);
      return controller.signal;
    });
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'locks');
  });

  /**
   * Opens a browser tab. All tabs in these tests share the same memory, like duplicated tabs do.
   */
  function openTab(): NameTag {
    return TestBed.runInInjectionContext(() => new NameTag());
  }

  /**
   * Waits until a tab is certain about its id. The clock is moved forward by hand, so the result
   * does not depend on how busy the computer is.
   */
  async function confirmId(tab: NameTag): Promise<string> {
    const id = tab.confirmId();
    await vi.advanceTimersByTimeAsync(100);
    return id;
  }

  it('gives a duplicated tab its own id', async () => {
    const original = openTab();
    const originalId = await confirmId(original);
    const duplicateId = await confirmId(openTab());
    expect(duplicateId).not.toBe(originalId);
    expect(await confirmId(original)).toBe(originalId);
  });

  it('keeps the id when the page is reloaded and the old page is cleaned up a bit later', async () => {
    const id = await confirmId(openTab());
    setTimeout(() => reservations.clear(), 20);
    expect(await confirmId(openTab())).toBe(id);
  });

  it('keeps its own name when somebody else joins in another tab', () => {
    const annasTab = openTab();
    annasTab.writeName('Anna');
    sessionStorage.clear();
    const bensTab = openTab();
    expect(bensTab.name()).toBe('Anna');
    bensTab.writeName('Ben');
    expect([annasTab.name(), bensTab.name()]).toEqual(['Anna', 'Ben']);
  });

  it('remembers the name of the tab when the page is reloaded', () => {
    openTab().writeName('Anna');
    localStorage.setItem('spectrum-player-name', 'Ben');
    expect(openTab().name()).toBe('Anna');
  });

  it('works in browsers that do not support reservations', async () => {
    Object.defineProperty(navigator, 'locks', { value: undefined, configurable: true });
    const id = await confirmId(openTab());
    expect(await confirmId(openTab())).toBe(id);
  });
});
