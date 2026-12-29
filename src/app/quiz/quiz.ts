import { computed, signal } from '@angular/core';
import { Song } from '../songbook/song';
import { Songbook } from '../songbook/songbook';
import { CategorySummary } from './category-summary';
import { Countdown } from './countdown';
import { HouseRules } from './house-rules';
import { Player } from './player';
import { PlayerCircle } from './player-circle';
import { SongDeck } from './song-deck';

/**
 * The steps of the game. A player chooses a category, and then one or more songs from it are
 * played:
 *
 * - `choosing`: one player picks a category.
 * - `cueing`: a song was drawn and is being loaded. Nothing can be heard yet.
 * - `listening`: the music plays and every player may press the buzzer.
 * - `answering`: somebody pressed the buzzer. The music is paused while that player says the
 *   answer.
 * - `revealed`: everybody sees which song it was.
 *
 * After `revealed`, the game continues with `cueing` if another song from the same category
 * follows, with `choosing` if it is time for a new category, or with `finished` if all songs have
 * been played.
 */
export type QuizPhase = 'choosing' | 'cueing' | 'listening' | 'answering' | 'revealed' | 'finished';

/**
 * What happens after the current song:
 *
 * - `song`: another song from the same category follows.
 * - `category`: the next player chooses a new category.
 * - `end`: the game is over, because there are no songs left.
 */
export type NextStep = 'song' | 'category' | 'end';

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
   * The position of the current song within its category as a changeable value. Only the quiz
   * itself may change it.
   */
  private readonly currentSongNumber = signal(0);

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
   * How many songs have been played since the category was chosen, including the current one. The
   * first song has the number one.
   */
  readonly songNumber = this.currentSongNumber.asReadonly();

  /**
   * How many songs are played in total before the next player chooses a category. This is less than
   * the host has asked for if the category does not have enough songs left.
   */
  readonly songCount = computed(() =>
    Math.min(this.rules.songsPerCategory, this.songNumber() + (this.drawnFrom()?.songsLeft() ?? 0)),
  );

  /**
   * The player who pressed the buzzer first in this round, or `null` if nobody has pressed it yet.
   */
  readonly answeringPlayer = this.fastestPlayer.asReadonly();

  /**
   * Seconds the answering player has left. Zero while nobody is answering.
   */
  readonly secondsLeft = this.answerTimer.secondsLeft;

  /**
   * The player who has the turn: they have chosen the current category or are about to choose one.
   * The turn is passed on as soon as the last song of the category is revealed.
   */
  readonly currentPlayer = computed(() => this.players.currentPlayer());

  /**
   * All categories of the game, including used-up ones, and how many songs each of them has left.
   */
  readonly categories = computed<readonly CategorySummary[]>(() =>
    this.decks.map((deck) => ({ name: deck.name, songsLeft: deck.songsLeft() })),
  );

  /**
   * What happens after the current song.
   */
  readonly nextStep = computed<NextStep>(() => {
    if (this.songNumber() < this.songCount()) {
      return 'song';
    }
    return this.categories().some((category) => category.songsLeft > 0) ? 'category' : 'end';
  });

  /**
   * Prepares a new game and gives the turn to the first player.
   *
   * @param songbook The categories and songs to play with.
   * @param players The people who take part.
   * @param rules What the group has agreed on for this game.
   */
  constructor(
    songbook: Songbook,
    private readonly players: PlayerCircle,
    readonly rules: HouseRules,
  ) {
    this.decks = songbook.categories.map((category) => new SongDeck(category));
    this.players.passTurn();
  }

  /**
   * Chooses a category and draws the first song from it. Works only while a category is being
   * chosen.
   *
   * @param name Name of the chosen category. Unknown and used-up categories are ignored.
   */
  chooseCategory(name: string): void {
    if (this.phase() !== 'choosing') {
      return;
    }

    const deck = this.decks.find((candidate) => candidate.name === name);
    if (!deck?.songsLeft()) {
      return;
    }

    this.drawnFrom.set(deck);
    this.currentSongNumber.set(1);
    this.cueSong(deck);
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
   * then has as many seconds as the {@link rules} allow before the answer is revealed
   * automatically.
   *
   * @param player The person who pressed the buzzer.
   */
  buzz(player: Player): void {
    if (this.phase() !== 'listening') {
      return;
    }

    this.fastestPlayer.set(player);
    this.currentPhase.set('answering');
    this.answerTimer.start(this.rules.answerSeconds, () => this.reveal());
  }

  /**
   * Shows everybody which song it was. Usually this happens automatically, but it can also be
   * triggered early, for example when nobody knows the song. If it was the last song of the
   * category, the turn is passed on to the next player.
   */
  reveal(): void {
    if (this.phase() !== 'listening' && this.phase() !== 'answering') {
      return;
    }

    this.answerTimer.stop();
    if (this.nextStep() !== 'song') {
      this.players.passTurn();
    }
    this.currentPhase.set('revealed');
  }

  /**
   * Throws the current song away without revealing it, for example because its video cannot be
   * played. Another song from the same category takes its place, so the broken one does not count.
   *
   * If the category has no songs left, a new one is chosen. The same player may do this if they
   * have not heard a single song from their category yet.
   */
  skipSong(): void {
    if (this.phase() !== 'cueing' && this.phase() !== 'listening') {
      return;
    }

    const deck = this.drawnFrom();
    if (deck?.songsLeft()) {
      this.cueSong(deck);
      return;
    }
    if (this.songNumber() > 1) {
      this.players.passTurn();
    }
    this.finishCategory();
  }

  /**
   * Leaves the revealed answer and does whatever {@link nextStep} says.
   */
  continue(): void {
    if (this.phase() !== 'revealed') {
      return;
    }

    const deck = this.drawnFrom();
    if (deck && this.nextStep() === 'song') {
      this.currentSongNumber.update((songNumber) => songNumber + 1);
      this.cueSong(deck);
    } else {
      this.finishCategory();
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
   * Draws the next song and gets everything ready for it. If the same song is also part of other
   * categories, it is removed from them, so that nobody hears a song twice.
   *
   * @param deck The deck of the chosen category. It must not be empty.
   */
  private cueSong(deck: SongDeck): void {
    const song = deck.draw();
    if (song) {
      this.decks.forEach((otherDeck) => otherDeck.remove(song));
    }
    this.drawnSong.set(song);
    this.fastestPlayer.set(null);
    this.currentPhase.set('cueing');
  }

  /**
   * Lets the player who has the turn choose a new category, or ends the game if there are no songs
   * left.
   */
  private finishCategory(): void {
    const hasSongsLeft = this.categories().some((category) => category.songsLeft > 0);
    this.currentPhase.set(hasSongsLeft ? 'choosing' : 'finished');
  }
}
