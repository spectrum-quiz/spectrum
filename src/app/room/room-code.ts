import { createRandomText } from './random-text';

/**
 * Letters that may appear in a room code. Vowels are left out so that a code never forms a word by
 * accident, and because the letters I and O are easily confused with the digits 1 and 0.
 */
const roomCodeLetters = 'BCDFGHJKLMNPQRSTVWXZ';

/**
 * Number of letters in a room code. Four are quick to type and still allow 160,000 different rooms.
 */
export const roomCodeLength = 4;

/**
 * Text placed in front of the room code to form the public address of a room. All applications in
 * the world that use the free PeerJS service share one address book, so the prefix avoids clashes
 * with other apps.
 */
const addressPrefix = 'spectrum-music-quiz-';

/**
 * Makes up a code for a new room.
 *
 * @returns Four random capital letters, for example "KQTB".
 */
export function createRoomCode(): string {
  return createRandomText(roomCodeLetters, roomCodeLength);
}

/**
 * Cleans up a room code that a person typed in, so that " kqtb " works just as well as "KQTB".
 *
 * @param typedCode The text exactly as it was typed.
 * @returns The code in capital letters without surrounding spaces.
 */
export function tidyRoomCode(typedCode: string): string {
  return typedCode.trim().toUpperCase();
}

/**
 * Translates a room code into the address under which the room can be found on the internet.
 *
 * @param code The room code in capital letters.
 * @returns The address that the PeerJS service knows the room by.
 */
export function toRoomAddress(code: string): string {
  return addressPrefix + code.toLowerCase();
}
