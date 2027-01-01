import { DOCUMENT, DestroyRef, Injectable, inject } from '@angular/core';

/**
 * The light of the screen. Many devices switch it off after a short time without any touch.
 *
 * That would be annoying for somebody who listens to a song with a finger above the buzzer. On the
 * host screen, it would even be fatal if this is a phone or a tablet: as soon as the light is off,
 * the page stands still, and nobody can enter the room anymore.
 */
@Injectable()
export class ScreenLight {
  /**
   * The web page. It knows whether somebody is currently looking at it.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * Keeps the light on until it is released. `null` if the device may switch the light off.
   */
  private lock: WakeLockSentinel | null = null;

  /**
   * Whether the light is supposed to stay on.
   */
  private isWanted = false;

  /**
   * Whether the device was asked to keep the light on and has not answered yet.
   */
  private isAsking = false;

  /**
   * Starts watching for the moments at which the wish to keep the light on has to be repeated.
   * Devices forget it whenever somebody switches to another app. Some of them also refuse it until
   * somebody touches the page.
   */
  constructor() {
    const refresh = () => void this.refresh();
    this.document.addEventListener('visibilitychange', refresh);
    this.document.addEventListener('click', refresh);
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('visibilitychange', refresh);
      this.document.removeEventListener('click', refresh);
      this.allowOff();
    });
  }

  /**
   * Asks the device to keep the light on until {@link allowOff} is called.
   */
  keepOn(): void {
    this.isWanted = true;
    void this.refresh();
  }

  /**
   * Allows the device to switch the light off as usual.
   */
  allowOff(): void {
    this.isWanted = false;
    void this.lock?.release();
    this.lock = null;
  }

  /**
   * Repeats the wish to keep the light on, if there is one and the device does not fulfil it
   * already. Some devices do not support this or refuse it, for example when the battery is low.
   * The game works anyway, so this is not treated as a problem.
   */
  private async refresh(): Promise<void> {
    const isOn = this.lock !== null && !this.lock.released;
    const isVisible = this.document.visibilityState === 'visible';
    if (!this.isWanted || isOn || this.isAsking || !isVisible) {
      return;
    }

    this.isAsking = true;
    try {
      this.lock = await this.document.defaultView!.navigator.wakeLock.request('screen');
    } catch {
      this.lock = null;
    }
    this.isAsking = false;
    if (!this.isWanted) {
      // Somebody has changed their mind while the device was still thinking about it.
      this.allowOff();
    }
  }
}
