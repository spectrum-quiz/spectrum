import { computed, signal } from '@angular/core';
import { Category, CategorySection } from '../songbook/category';
import { Song, isSameSong, withoutRepetitions } from '../songbook/song';
import { shuffle } from './shuffle';

/**
 * A shuffled deck of cards in which every card is a song of the same category.
 *
 * Whenever a player picks the category, the top card is drawn and does not come back. This way no
 * song is played twice in a game and nobody can predict which song comes next.
 */
export class SongDeck {
  /**
   * Name of the category all songs in this deck belong to.
   */
  readonly name: string;

  /**
   * What the songs in this deck have in common.
   */
  readonly section: CategorySection;

  /**
   * Songs that have not been played yet. The last one in the list is the top card.
   */
  private readonly cards = signal<readonly Song[]>([]);

  /**
   * Number of songs that can still be drawn.
   */
  readonly songsLeft = computed(() => this.cards().length);

  /**
   * Builds a freshly shuffled deck. A song that is listed several times becomes only one card.
   *
   * @param category The category whose songs become the cards.
   */
  constructor(category: Category) {
    this.name = category.name;
    this.section = category.section;
    this.cards.set(shuffle(withoutRepetitions(category.songs)));
  }

  /**
   * Takes the top card off the deck.
   *
   * @returns The drawn song, or `null` if the deck is already empty.
   */
  draw(): Song | null {
    const song = this.cards().at(-1) ?? null;
    this.cards.update((cards) => cards.slice(0, -1));
    return song;
  }

  /**
   * Takes a song out of the deck, no matter where it is. Nothing happens if the deck does not
   * contain it.
   *
   * @param song The song that must not be drawn anymore.
   */
  remove(song: Song): void {
    this.cards.update((cards) => cards.filter((card) => !isSameSong(card, song)));
  }
}
