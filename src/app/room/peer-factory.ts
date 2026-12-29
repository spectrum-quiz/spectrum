import { InjectionToken } from '@angular/core';
import { Peer } from 'peerjs';

/**
 * Creates a "peer", which is this device's telephone: it can call other devices and be called by
 * them. The devices then talk to each other directly, without a server in between.
 *
 * @param address The address other devices can call. Leave it out if nobody needs to call this
 *   device.
 */
export type PeerFactory = (address?: string) => Peer;

/**
 * Provides the function that creates peers. Classes ask for it instead of creating peers on their
 * own, so that automated tests can hand them a fake telephone that works without internet.
 */
export const peerFactory = new InjectionToken<PeerFactory>('peerFactory', {
  providedIn: 'root',
  factory: () => (address) => (address ? new Peer(address) : new Peer()),
});
