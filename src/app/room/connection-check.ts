import { Injectable, signal } from '@angular/core';
import { connectionSettings } from './connection-settings';

/**
 * Finds out whether this browser is able to talk directly to other devices.
 *
 * To be reachable for another device, a browser has to tell it an address, just like a caller needs
 * a phone number. Some browsers never hand out an address, because a setting, an extension or the
 * administrator of the computer forbids it. The game cannot work in such a browser, so people
 * should learn about it before they wait for players in vain.
 */
@Injectable({ providedIn: 'root' })
export class ConnectionCheck {
  /**
   * The result as a changeable value. Only the check itself may change it.
   */
  private readonly hasNoAddress = signal(false);

  /**
   * Whether this browser refuses direct connections. It is `false` until the check has proven it,
   * which usually takes less than a second.
   */
  readonly isBlocked = this.hasNoAddress.asReadonly();

  /**
   * Starts the check right away.
   */
  constructor() {
    void this.run();
  }

  /**
   * Prepares a connection to nobody and watches whether the browser comes up with an address for
   * it.
   */
  private async run(): Promise<void> {
    if (typeof RTCPeerConnection === 'undefined') {
      this.hasNoAddress.set(true);
      return;
    }

    const connection = new RTCPeerConnection(connectionSettings);
    connection.addEventListener('icecandidate', ({ candidate }) => {
      // The browser reports one address after the other, and `null` once there are no more. Firefox also
      // reports an empty address shortly before the end, which does not count.
      if (candidate?.candidate) {
        connection.close();
      } else if (candidate === null) {
        this.hasNoAddress.set(true);
        connection.close();
      }
    });
    connection.createDataChannel('check');
    await connection.setLocalDescription();
  }
}
