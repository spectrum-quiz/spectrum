import { Injectable, computed, effect, inject, signal } from '@angular/core';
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
   * Everybody who takes part, and their teams. Both stay when a new quiz is started.
   */
  readonly players = new PlayerCircle();

  /**
   * The songs the quiz is played with, or `null` if none have been selected yet.
   */
  readonly songbook = signal<Songbook | null>(null);

  /**
   * How many rounds are played at most. In every round, one player chooses a category. The host can
   * change it before the quiz starts.
   */
  readonly rounds = signal(10);

  /**
   * How many songs are played in a row before the next player chooses a category. The host can
   * change it before the quiz starts.
   */
  readonly songsPerCategory = signal(1);

  /**
   * Number of seconds a player has to say the answer after pressing the buzzer. The host can change
   * it before the quiz starts.
   */
  readonly answerSeconds = signal(10);

  /**
   * The running quiz as a changeable value. Only the quizmaster may change it.
   */
  private readonly runningQuiz = signal<Quiz | null>(null);

  /**
   * The running quiz, or `null` while everybody is still waiting for the start.
   */
  readonly quiz = this.runningQuiz.asReadonly();

  /**
   * Whether everything needed to start is there: some songs and at least one player who can take
   * part.
   */
  readonly isReady = computed(
    () => this.songbook() !== null && this.players.activePlayers().length > 0,
  );

  /**
   * Tells the host what is still missing before the game can start.
   */
  readonly hint = computed(() => {
    const undecidedCount = this.players.undecidedPlayers().length;
    if (!this.songbook()) {
      return 'Select a songbook to continue.';
    }
    if (undecidedCount > 0) {
      return undecidedCount === 1
        ? '1 player is still choosing a team.'
        : `${undecidedCount} players are still choosing a team.`;
    }
    return this.isReady() ? 'Everybody here? Then go!' : 'Waiting for the first player.';
  });

  /**
   * The current state of the game in the form in which it is sent to the phones.
   */
  private readonly snapshot = computed<GameSnapshot>(() => {
    const quiz = this.quiz();
    return {
      phase: quiz?.phase() ?? 'lobby',
      teams: this.players.teams.teams().map(({ id, name }) => ({ id, name: name() })),
      players: this.players.presentPlayers().map((player) => this.summarize(player)),
      currentPlayer: this.summarizeIfPresent(quiz?.currentPlayer()),
      answeringPlayer: this.summarizeIfPresent(quiz?.answeringPlayer()),
      secondsLeft: quiz?.secondsLeft() ?? 0,
      answerSeconds: quiz?.rules.answerSeconds ?? 0,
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
   * Starts a new quiz with the selected songbook. Nothing happens if something is still missing or
   * if a quiz is already running, for example because somebody has double-clicked the button.
   */
  startQuiz(): void {
    const songbook = this.songbook();
    if (songbook && this.isReady() && !this.quiz()) {
      const rules = {
        rounds: this.rounds(),
        songsPerCategory: this.songsPerCategory(),
        answerSeconds: this.answerSeconds(),
      };
      this.runningQuiz.set(new Quiz(songbook, this.players, rules));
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
    if (!player) {
      return;
    }
    if (message.type === 'choose-team') {
      this.assignTeam(player, message.teamId);
      return;
    }

    const quiz = this.quiz();
    if (!quiz) {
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
   * Lets a player join the team they have chosen. While a quiz is running, only those who do not
   * have a team yet may choose one, so that nobody can change sides in the middle of a game.
   *
   * @param player The person who has chosen.
   * @param teamId Unique text that identifies the team. It is ignored if the team was removed in
   *   the meantime.
   */
  private assignTeam(player: Player, teamId: string): void {
    const team = this.players.teams.find(teamId);
    if (team && (!this.quiz() || this.players.isUndecided(player))) {
      player.team.set(team);
    }
  }

  /**
   * Reduces a player to the few facts the phones need to know.
   *
   * @param player The player to describe.
   * @returns The facts about the player.
   */
  private summarize(player: Player): PlayerSummary {
    return { id: player.id, name: player.name(), teamId: player.team()?.id ?? null };
  }

  /**
   * Does the same as {@link summarize} for a role that may not be taken by anybody at the moment.
   *
   * @param player The player, if there is one.
   * @returns The facts, or `null` if there is no player.
   */
  private summarizeIfPresent(player: Player | null | undefined): PlayerSummary | null {
    return player ? this.summarize(player) : null;
  }
}
