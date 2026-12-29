import { Injectable, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Player } from '../quiz/player';
import { PlayerCircle } from '../quiz/player-circle';
import { Quiz } from '../quiz/quiz';
import { GameSnapshot, PlayerSummary } from '../room/game-snapshot';
import { PlayerMessage } from '../room/player-message';
import { Room } from '../room/room';
import { Songbook } from '../songbook/songbook';

/**
 * The person who runs the evening: welcomes the players, starts the quiz, listens to what the
 * players say and keeps everybody informed.
 *
 * The quizmaster connects the two halves of the app. The {@link Quiz} knows the rules but nothing
 * about phones, and the {@link Room} knows the phones but nothing about the rules.
 */
@Injectable()
export class Quizmaster {
  /**
   * The room in which the TV and the phones meet.
   */
  private readonly room = inject(Room);

  /**
   * Everybody who takes part. The players stay when a new quiz is started.
   */
  readonly players = new PlayerCircle();

  /**
   * The songs the quiz is played with, or `null` if none have been selected yet.
   */
  readonly songbook = signal<Songbook | null>(null);

  /**
   * Number of songs in the largest category of the songbook. It makes no sense to play more songs
   * in a row.
   */
  readonly largestCategorySize = computed(() =>
    Math.max(1, ...(this.songbook()?.categories.map(({ songs }) => songs.length) ?? [])),
  );

  /**
   * How many songs are played in a row before the next player chooses a category. The host can
   * change it before the quiz starts. It is lowered automatically if the songbook does not have
   * enough songs.
   */
  readonly songsPerCategory = linkedSignal<number, number>({
    source: this.largestCategorySize,
    computation: (largestSize, previous) => Math.min(previous?.value ?? 1, largestSize),
  });

  /**
   * The running quiz as a changeable value. Only the quizmaster may change it.
   */
  private readonly runningQuiz = signal<Quiz | null>(null);

  /**
   * The running quiz, or `null` while everybody is still waiting for the start.
   */
  readonly quiz = this.runningQuiz.asReadonly();

  /**
   * Whether everything needed to start is there: some songs and at least one player.
   */
  readonly isReady = computed(
    () => this.songbook() !== null && this.players.presentPlayers().length > 0,
  );

  /**
   * The current state of the game in the form in which it is sent to the phones.
   */
  private readonly snapshot = computed<GameSnapshot>(() => {
    const quiz = this.quiz();
    return {
      phase: quiz?.phase() ?? 'lobby',
      currentPlayer: this.summarize(quiz?.currentPlayer()),
      answeringPlayer: this.summarize(quiz?.answeringPlayer()),
      secondsLeft: quiz?.secondsLeft() ?? 0,
      categories: quiz?.categories() ?? [],
      nextStep: quiz?.nextStep() ?? 'category',
      revealedSong: quiz?.phase() === 'revealed' ? quiz.song() : null,
    };
  });

  /**
   * Starts listening to the players and announces every change of the game to them.
   */
  constructor() {
    this.room.messages
      .pipe(takeUntilDestroyed())
      .subscribe(({ playerId, message }) => this.handleMessage(playerId, message));
    this.room.departures
      .pipe(takeUntilDestroyed())
      .subscribe((playerId) => this.players.find(playerId)?.leave());
    effect(() => this.room.announce(this.snapshot()));
  }

  /**
   * Starts a new quiz with the selected songbook. Nothing happens if something is still missing.
   */
  startQuiz(): void {
    const songbook = this.songbook();
    if (songbook && this.isReady()) {
      this.runningQuiz.set(new Quiz(songbook, this.players, this.songsPerCategory()));
    }
  }

  /**
   * Ends the running quiz and brings everybody back to the waiting area, where the next one can be
   * started.
   */
  endQuiz(): void {
    this.quiz()?.stop();
    this.runningQuiz.set(null);
  }

  /**
   * Reacts to something a player said. Only the player who has the turn may choose a category or
   * continue, so the same message from anybody else is ignored.
   *
   * @param playerId Unique text that identifies the player.
   * @param message What the player said.
   */
  private handleMessage(playerId: string, message: PlayerMessage): void {
    if (message.type === 'join') {
      this.players.welcome(playerId, message.name);
      return;
    }

    const player = this.players.find(playerId);
    const quiz = this.quiz();
    if (!player || !quiz) {
      return;
    }

    if (message.type === 'buzz') {
      quiz.buzz(player);
    } else if (player === quiz.currentPlayer()) {
      if (message.type === 'choose-category') {
        quiz.chooseCategory(message.category);
      } else {
        quiz.continue();
      }
    }
  }

  /**
   * Reduces a player to the few facts the phones need to know.
   *
   * @param player The player, if there is one.
   * @returns The facts, or `null` if there is no player.
   */
  private summarize(player: Player | null | undefined): PlayerSummary | null {
    return player ? { id: player.id, name: player.name() } : null;
  }
}
