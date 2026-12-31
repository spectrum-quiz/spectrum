/**
 * Servers that pass messages on between the host screen and a phone if the two cannot reach each
 * other directly. Experts call them "TURN servers".
 *
 * Usually nobody needs them, because devices in the same Wi-Fi find a direct way. There often is no
 * direct way if a phone uses mobile data, if the host screen is online through the hotspot of a
 * phone, or if the Wi-Fi belongs to a company or is meant for guests. Without a relay server,
 * players then cannot enter the room.
 *
 * The list is empty because relay servers cost money to run, so each of them requires an account.
 * The readme explains how to get one. An entry looks like this:
 *
 * ```ts
 * {
 *   urls: 'turn:relay.example.com:443?transport=tcp',
 *   username: 'name',
 *   credential: 'password',
 * }
 * ```
 *
 * Everybody who opens the app can read these entries. Never enter a password that is used for
 * anything else.
 */
export const relayServers: readonly RTCIceServer[] = [];
