/**
 * Creates a random text, for example a room code.
 *
 * @param characters All characters that may appear in the result.
 * @param length How many characters the result has.
 * @returns The random text.
 */
export function createRandomText(characters: string, length: number): string {
  const randomNumbers = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(randomNumbers, (number) => characters[number % characters.length]).join('');
}
