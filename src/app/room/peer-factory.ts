import { InjectionToken } from '@angular/core';
import { Peer } from 'peerjs';
import { connectionSettings } from './connection-settings';

/**
 * The state the browser reports a few seconds after the other device has stopped responding, for
 * example because its page was closed or its Wi-Fi is gone.
 *
 * The browser would keep hoping for up to half a minute before it ends the connection by itself.
 * That is far too long for a game, so the app hangs up right away and the phone calls again. This
 * only makes sense once both devices have been connected. Before that, the browser may still find a
 * way.
 */
export const lostContact: RTCIceConnectionState = 'disconnected';

/**
 * Creates a "peer", which is this device's telephone: it can call other devices and be called by
 * them. The devices then talk to each other directly, without a server in between.
 *
 * @param address The address other devices can call. Leave it out if nobody needs to call this
 *   device.
 * @param secret Proves that the address belongs to this device. With the same secret, the device
 *   can use its address again right away, even if the PeerJS service has not noticed yet that the
 *   previous telephone is gone.
 */
export type PeerFactory = (address?: string, secret?: string) => Peer;

/**
 * Provides the function that creates peers. Classes ask for it instead of creating peers on their
 * own, so that automated tests can hand them a fake telephone that works without internet.
 */
export const peerFactory = new InjectionToken<PeerFactory>('peerFactory', {
  providedIn: 'root',
  factory: () => (address, secret) => {
    const options = { config: connectionSettings, ...(secret && { token: secret }) };
    return address ? new Peer(address, options) : new Peer(options);
  },
});
