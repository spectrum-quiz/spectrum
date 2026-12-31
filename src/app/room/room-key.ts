import { createRandomText } from './random-text';
import { createRoomCode } from './room-code';

/**
 * Characters that may appear in the secret of a room.
 */
const secretCharacters = 'abcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Number of characters in the secret of a room. It is long enough that nobody can guess it.
 */
const secretLength = 20;

/**
 * The key to a room. Only the host screen has it. With the same key, the host screen can open the
 * same room again, for example after its page was reloaded.
 */
export interface RoomKey {
  /**
   * The code players type in to enter the room. Everybody may know it.
   */
  readonly code: string;

  /**
   * Proves to the PeerJS service that the room belongs to this host screen. Without it, the service
   * would refuse to open a room whose code is still in use. Nobody else may know it.
   */
  readonly secret: string;
}

/**
 * Makes a key for a new room.
 *
 * @returns A key with a random code and a random secret.
 */
export function createRoomKey(): RoomKey {
  return { code: createRoomCode(), secret: createRandomText(secretCharacters, secretLength) };
}
