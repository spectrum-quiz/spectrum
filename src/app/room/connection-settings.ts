import { relayServers } from './relay-servers';

/**
 * Tells the browser which servers may help to connect the host screen with a phone.
 *
 * The first server belongs to Google and is free. It only tells a device under which address it can
 * be seen from the internet and never gets to see any messages. The relay servers are the last
 * resort if there is no direct way between both devices.
 *
 * PeerJS has settings of its own, but the relay servers listed there do not exist anymore.
 */
export const connectionSettings: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...relayServers],
};
