import { computed, signal } from '@angular/core';
import { Song } from '../songbook/song';
import { Songbook } from '../songbook/songbook';
import { CategorySummary } from './category-summary';
import { Countdown } from './countdown';
import { Player } from './player';
import { PlayerCircle } from './player-circle';
import { SongDeck } from './song-deck';

/**
 * Number of seconds a player has to say the answer after pressing the buzzer.
 */
export const answerSeconds = 10;

/**
 * The steps every round goes through, in this order:
 *
 * - `choosing`: one player picks a category.
 * - `cueing`: a song was drawn and is being loaded. Nothing can be heard yet.
 * - `listening`: the music plays and every player may press the buzzer.
 * - `answering`: somebody pressed the buzzer. The music is paused while that player says the
 *   answer.
 * - `revealed`: everybody sees which song it was.
 *
 * After the last song the quiz ends up in `finished` instead of `choosing`.
 */
export type QuizPhase = 'choosing' | 'cueing' | 'listening' | 'answering' | 'revealed' | 'finished';

/**
 * One game from the first to the last song. It knows the rules and decides what may happen when.
 *
 * Every action checks whether it fits the current step and is ignored otherwise. This matters
 * because several people act at the same time: when two players press the buzzer almost
 * simultaneously, the first one wins and the second press has no effect.
 *
 * The quiz does not keep any score. The players count their points themselves.
 */
export class Quiz {
  /**
   * One deck of songs per category of the songbook.
   */
  private readonly decks: readonly SongDeck[];

  /**
   * Timer that runs while a player is answering.
   */
  private readonly answerTimer = new Countdown();

  /**
   * The current step as a changeable value. Only the quiz itself may change it.
   */
  private readonly currentPhase = signal<QuizPhase>('choosing');

  /**
   * The current song as a changeable value. Only the quiz itself may change it.
   */
  private readonly drawnSong = signal<Song | null>(null);

  /**
   * The category of the current song as a changeable value. Only the quiz itself may change it.
   */
  private readonly drawnFrom = signal<SongDeck | null>(null);

  /**
   * The player who pressed the buzzer as a changeable value. Only the quiz itself may change it.
   */
  private readonly fastestPlayer = signal<Player | null>(null);

  /**
   * The step the current round is in.
   */
  readonly phase = this.currentPhase.asReadonly();

  /**
   * The song of the current round, or `null` before the first category was chosen.
   */
  readonly song = this.drawnSong.asReadonly();

  /**
   * Name of the category the current song was drawn from. Empty before the first category was
   * chosen.
   */
  readonly categoryName = computed(() => this.drawnFrom()?.name ?? '');

  /**
   * The player who pressed the buzzer first in this round, or `null` if nobody has pressed it yet.
   */
  readonly answeringPlayer = this.fastestPlayer.asReadonly();

  /**
   * Seconds the answering player has left. Zero while nobody is answering.
   */
  readonly secondsLeft = this.answerTimer.secondsLeft;

  /**
   * The player who chooses the next category. As soon as a song is revealed, this is the next
   * player.
   */
  readonly currentPlayer = computed(() => this.players.currentPlayer());

  /**
   * All categories of the game, including used-up ones, and how many songs each of them has left.
   */
  readonly categories = computed<readonly CategorySummary[]>(() =>
    this.decks.map((deck) => ({ name: deck.name, songsLeft: deck.songsLeft() })),
  );

  /**
   * Prepares a new game and gives the turn to the first player.
   *
   * @param songbook The categories and songs to play with.
   * @param players The people who take part.
   */
  constructor(
    songbook: Songbook,
    private readonly players: PlayerCircle,
  ) {
    this.decks = songbook.categories.map((category) => new SongDeck(category));
    this.players.passTurn();
  }

  /**
   * Starts a round by drawing a song from a category. Works only while a category is being chosen.
   *
   * @param name Name of the chosen category. Unknown and used-up categories are ignored.
   */
  chooseCategory(name: string): void {
    if (this.phase() !== 'choosing') {
      return;
    }

    const deck = this.decks.find((candidate) => candidate.name === name);
    const song = deck?.draw();
    if (!deck || !song) {
      return;
    }

    this.drawnFrom.set(deck);
    this.drawnSong.set(song);
    this.fastestPlayer.set(null);
    this.currentPhase.set('cueing');
  }

  /**
   * Opens the buzzers. Call this once the loaded song can actually be heard.
   */
  startListening(): void {
    if (this.phase() === 'cueing') {
      this.currentPhase.set('listening');
    }
  }

  /**
   * Handles a press of the buzzer. Only the first press while the music plays counts. That player
   * then has {@link answerSeconds} seconds before the answer is revealed automatically.
   *
   * @param player The person who pressed the buzzer.
   */
  buzz(player: Player): void {
    if (this.phase() !== 'listening') {
      return;
    }

    this.fastestPlayer.set(player);
    this.currentPhase.set('answering');
    this.answerTimer.start(answerSeconds, () => this.reveal());
  }

  /**
   * Shows everybody which song it was and passes the turn on to the next player. Usually this
   * happens automatically, but it can also be triggered early, for example when nobody knows the
   * song.
   */
  reveal(): void {
    if (this.phase() !== 'listening' && this.phase() !== 'answering') {
      return;
    }

    this.answerTimer.stop();
    this.players.passTurn();
    this.currentPhase.set('revealed');
  }

  /**
   * Throws the current song away without revealing it, for example because its video cannot be
   * played. The same player chooses again, so nobody loses their turn because of a broken song.
   */
  skipSong(): void {
    if (this.phase() !== 'cueing' && this.phase() !== 'listening') {
      return;
    }
    this.beginRound();
  }

  /**
   * Leaves the revealed answer and moves on to the next round, or ends the game after the last
   * song.
   */
  continue(): void {
    if (this.phase() === 'revealed') {
      this.beginRound();
    }
  }

  /**
   * Stops everything that is still running. Call this when the game is abandoned.
   */
  stop(): void {
    this.answerTimer.stop();
    this.currentPhase.set('finished');
  }

  /**
   * Lets the current player choose a category, or ends the game if there are no songs left.
   */
  private beginRound(): void {
    const hasSongsLeft = this.categories().some((category) => category.songsLeft > 0);
    this.currentPhase.set(hasSongsLeft ? 'choosing' : 'finished');
  }
}
