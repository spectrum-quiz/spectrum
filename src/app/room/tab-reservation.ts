/**
 * Milliseconds to wait until something becomes free. After a page was reloaded, it takes a moment
 * until the browser has cleaned up the old page and cancelled its reservations.
 */
const reservationTimeout = 2000;

/**
 * Reserves something for this browser tab, so that no other tab can use it at the same time.
 *
 * When somebody duplicates a tab, the browser copies its memory. Both tabs would then claim to be
 * the same player or to run the same game. With a reservation, the tab that comes second notices
 * this and can start from scratch.
 *
 * @param window The browser window that belongs to this tab.
 * @param name Unique text that identifies what should be reserved. The browser cancels the
 *   reservation when the page is closed or reloaded.
 * @returns Whether it worked. It fails if another tab has already reserved the same. Browsers that
 *   do not support reservations always agree.
 */
export function reserveForTab(window: Window, name: string): Promise<boolean> {
  const locks: LockManager | undefined = window.navigator.locks;
  if (!locks) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const signal = AbortSignal.timeout(reservationTimeout);
    locks
      .request(name, { signal }, () => {
        resolve(true);
        // The browser keeps the reservation until this promise is fulfilled, which never happens.
        return new Promise<void>(() => undefined);
      })
      .catch(() => resolve(false));
  });
}
