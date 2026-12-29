/**
 * Mixes a list into a random order, like shuffling a pack of cards.
 *
 * @param items The list to mix. It stays unchanged.
 * @returns A new list with the same elements in random order.
 */
export function shuffle<Item>(items: readonly Item[]): Item[] {
  const shuffled = [...items];
  for (let last = shuffled.length - 1; last > 0; last--) {
    const picked = Math.floor(Math.random() * (last + 1));
    [shuffled[last], shuffled[picked]] = [shuffled[picked], shuffled[last]];
  }
  return shuffled;
}
