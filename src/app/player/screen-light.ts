import { DOCUMENT, DestroyRef, Injectable, inject } from '@angular/core';

/**
 * The light of the phone's screen. Phones switch it off after a short time without any touch, which
 * would be annoying for somebody who listens to a song with a finger above the buzzer.
 */
@Injectable()
export class ScreenLight {
  /**
   * The web page. It knows whether the player is currently looking at it.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * Keeps the light on as long as it exists. `null` if the phone may switch the light off.
   */
  private lock: WakeLockSentinel | null = null;

  /**
   * Whether the light is supposed to stay on.
   */
  private isWanted = false;

  /**
   * Starts watching whether the player looks at the page. Phones forget the wish to keep the light
   * on whenever the player switches to another app, so it has to be repeated afterwards.
   */
  constructor() {
    const refresh = () => void this.refresh();
    this.document.addEventListener('visibilitychange', refresh);
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('visibilitychange', refresh);
      this.allowOff();
    });
  }

  /**
   * Asks the phone to keep the light on until {@link allowOff} is called.
   */
  keepOn(): void {
    this.isWanted = true;
    void this.refresh();
  }

  /**
   * Allows the phone to switch the light off as usual.
   */
  allowOff(): void {
    this.isWanted = false;
    void this.lock?.release();
    this.lock = null;
  }

  /**
   * Repeats the wish to keep the light on, if there is one. Some phones do not support this or
   * refuse it, for example when the battery is low. The game works anyway, so this is not treated
   * as a problem.
   */
  private async refresh(): Promise<void> {
    if (!this.isWanted || this.document.visibilityState !== 'visible') {
      return;
    }
    try {
      this.lock = await this.document.defaultView!.navigator.wakeLock.request('screen');
    } catch {
      this.lock = null;
    }
  }
}
