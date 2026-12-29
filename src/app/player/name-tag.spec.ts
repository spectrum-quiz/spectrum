import { TestBed } from '@angular/core/testing';
import { NameTag } from './name-tag';

describe('NameTag', () => {
  let reservations: Map<string, Promise<unknown>>;

  beforeEach(() => {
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
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'locks');
  });

  /**
   * Opens a browser tab. All tabs in these tests share the same memory, like duplicated tabs do.
   */
  function openTab(): NameTag {
    return TestBed.runInInjectionContext(() => new NameTag());
  }

  it('gives a duplicated tab its own id', async () => {
    const original = openTab();
    const originalId = await original.confirmId();
    const duplicateId = await openTab().confirmId();
    expect(duplicateId).not.toBe(originalId);
    expect(await original.confirmId()).toBe(originalId);
  });

  it('keeps the id when the page is reloaded and the old page is cleaned up a bit later', async () => {
    const id = await openTab().confirmId();
    setTimeout(() => reservations.clear(), 20);
    expect(await openTab().confirmId()).toBe(id);
  });

  it('works in browsers that do not support reservations', async () => {
    Object.defineProperty(navigator, 'locks', { value: undefined, configurable: true });
    const id = await openTab().confirmId();
    expect(await openTab().confirmId()).toBe(id);
  });
});
