import { signal } from '@angular/core';

/**
 * Number of milliseconds in one second. Browser timers measure time in milliseconds.
 */
const oneSecond = 1000;

/**
 * A kitchen timer: wind it up, watch the seconds go down and get notified when it rings.
 */
export class Countdown {
  /**
   * The remaining time as a changeable value. Only the timer itself may change it.
   */
  private readonly remainingSeconds = signal(0);

  /**
   * Number that identifies the running browser timer. `undefined` while the timer stands still.
   */
  private ticking: ReturnType<typeof setInterval> | undefined;

  /**
   * Full seconds that remain until the timer rings. Zero while the timer stands still.
   */
  readonly secondsLeft = this.remainingSeconds.asReadonly();

  /**
   * Winds the timer up and lets it run. A run that is still in progress is cancelled first.
   *
   * @param seconds How long the timer runs.
   * @param ring Called once when the time is up. It is not called if the timer is stopped early.
   */
  start(seconds: number, ring: () => void): void {
    this.stop();
    this.remainingSeconds.set(seconds);
    this.ticking = setInterval(() => {
      this.remainingSeconds.update((remaining) => remaining - 1);
      if (this.remainingSeconds() > 0) {
        return;
      }
      this.stop();
      ring();
    }, oneSecond);
  }

  /**
   * Stops the timer without ringing and sets it back to zero.
   */
  stop(): void {
    clearInterval(this.ticking);
    this.ticking = undefined;
    this.remainingSeconds.set(0);
  }
}
