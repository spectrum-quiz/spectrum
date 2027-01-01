import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HouseRules } from '../quiz/house-rules';
import { Player } from '../quiz/player';
import { PlayerCircle } from '../quiz/player-circle';
import { Quiz } from '../quiz/quiz';
import { GameSnapshot, PlayerSummary } from '../room/game-snapshot';
import { LeaderMessage, PlayerMessage } from '../room/player-message';
import { Room } from '../room/room';
import { Songbook } from '../songbook/songbook';
import { GameNotes, Logbook } from './logbook';

/**
 * The person who runs the evening: welcomes the players, starts the quiz, listens to what the
 * players say and keeps everybody informed.
 *
 * The quizmaster connects the two halves of the app. The {@link Quiz} knows the rules but nothing
 * about phones, and the {@link Room} knows the phones but nothing about the rules.
 *
 * Do not confuse the quizmaster with the game leader, who is one of the players. The quizmaster is
 * the host screen itself and does what the game leader says.
 *
 * The quizmaster also keeps a {@link Logbook}, so that the game can go on after the page was
 * reloaded.
 */
@Injectable()
export class Quizmaster {
  /**
   * The room in which the host screen and the phones meet.
   */
  private readonly room = inject(Room);

  /**
   * Contains the state of the game before the page was reloaded.
   */
  private readonly logbook = inject(Logbook);

  /**
   * Knows whether the host has left the page.
   */
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Everybody who takes part, and their teams. Both stay when a new quiz is started.
   */
  readonly players = new PlayerCircle();

  /**
   * Whether the quizmaster has already looked into the logbook. Before that, nobody knows whether
   * an earlier game with another songbook goes on. The room is opened right afterwards, so this is
   * known as soon as there is a key.
   */
  readonly isPrepared = computed(() => this.room.key() !== null);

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
   * Whether players may steal the answer from the one who has pressed the buzzer. The host can
   * change it before the quiz starts.
   */
  readonly isStealingAllowed = signal(true);

  /**
   * The rules for the next quiz.
   */
  private readonly rules = computed<HouseRules>(() => ({
    rounds: this.rounds(),
    songsPerCategory: this.songsPerCategory(),
    answerSeconds: this.answerSeconds(),
    isStealingAllowed: this.isStealingAllowed(),
  }));

  /**
   * The running quiz as a changeable value. Only the quizmaster may change it.
   */
  private readonly runningQuiz = signal<Quiz | null>(null);

  /**
   * The running quiz, or `null` while everybody is still waiting for the start.
   */
  readonly quiz = this.runningQuiz.asReadonly();

  /**
   * Whether the quiz is interrupted as a changeable value. Only the quizmaster may change it.
   */
  private readonly interruption = signal(false);

  /**
   * Whether the {@link quiz} is waiting for the host to continue it, because the page was reloaded.
   */
  readonly isInterrupted = this.interruption.asReadonly();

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
      leader: this.summarizeIfPresent(this.players.leader()),
      currentPlayer: this.summarizeIfPresent(quiz?.currentPlayer()),
      answers: (quiz?.answers() ?? []).map((answer) => ({
        ...answer,
        player: this.summarize(answer.player),
      })),
      possibleThieves: (quiz?.possibleThieves() ?? []).map(({ id }) => id()),
      secondsLeft: quiz?.secondsLeft() ?? 0,
      answerSeconds: quiz?.rules.answerSeconds ?? 0,
      categories: quiz?.categories() ?? [],
      nextStep: quiz?.nextStep() ?? 'category',
      revealedSong: quiz?.phase() === 'revealed' ? quiz.song() : null,
    };
  });

  /**
   * What has to be written into the logbook. It is `null` until the room was opened for the first
   * time, so that the old entry is not overwritten before it was read. A quiz that is over does not
   * have to be continued, so it is left out.
   */
  private readonly notes = computed<GameNotes | null>(() => {
    const roomKey = this.room.key();
    const quiz = this.quiz();
    return (
      roomKey && {
        roomKey,
        songbook: this.songbook(),
        rules: this.rules(),
        players: this.players.takeNotes(),
        quiz: quiz && quiz.phase() !== 'finished' ? quiz.takeNotes() : null,
      }
    );
  });

  /**
   * Starts listening to the players and announces every change of the game to them.
   */
  constructor() {
    this.room.doorkeeper = ({ playerId, name }) => !this.players.isNameTaken(playerId, name);
    this.room.messages
      .pipe(takeUntilDestroyed())
      .subscribe(({ playerId, message }) => this.handleMessage(playerId, message));
    this.room.departures
      .pipe(takeUntilDestroyed())
      .subscribe((playerId) => this.players.find(playerId)?.leave());
    effect(() => this.room.announce(this.snapshot()));
    effect(() => {
      const notes = this.notes();
      if (notes) {
        this.logbook.write(notes);
      }
    });
  }

  /**
   * Opens the room, so that the players can join. If the page was only reloaded, it is the same
   * room as before, and everything in it is as it was.
   */
  async openRoom(): Promise<void> {
    const notes = await this.logbook.open();
    if (this.destroyRef.destroyed) {
      return;
    }

    if (notes) {
      this.restore(notes);
    }
    this.room.open(notes?.roomKey);
  }

  /**
   * Starts a new quiz with the selected songbook. Nothing happens if something is still missing or
   * if a quiz is already running, for example because somebody has double-clicked the button.
   */
  startQuiz(): void {
    const songbook = this.songbook();
    if (songbook && this.isReady() && !this.quiz()) {
      this.runningQuiz.set(Quiz.start(songbook, this.players, this.rules()));
    }
  }

  /**
   * Goes on with a quiz that was interrupted.
   */
  resumeQuiz(): void {
    this.interruption.set(false);
  }

  /**
   * Ends the running quiz and brings everybody back to the waiting area, where the next one can be
   * started.
   */
  endQuiz(): void {
    this.quiz()?.stop();
    this.runningQuiz.set(null);
    this.interruption.set(false);
  }

  /**
   * Brings everything back to where it was before the page was reloaded.
   *
   * @param notes The latest entry of the logbook.
   */
  private restore(notes: GameNotes): void {
    this.songbook.set(notes.songbook);
    this.rounds.set(notes.rules.rounds);
    this.songsPerCategory.set(notes.rules.songsPerCategory);
    this.answerSeconds.set(notes.rules.answerSeconds);
    this.isStealingAllowed.set(notes.rules.isStealingAllowed);
    this.players.restore(notes.players);
    if (notes.quiz && notes.songbook) {
      const quiz = Quiz.resume(notes.quiz, notes.songbook, this.players);
      this.runningQuiz.set(quiz);
      this.interruption.set(quiz.phase() !== 'finished');
    }
  }

  /**
   * Reacts to something a player said. Only the player who has the turn may choose a category, and
   * only the game leader may give points and move the game on. The same message from anybody else
   * is ignored.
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
    } else if (message.type === 'steal') {
      quiz.steal(player);
    } else if (message.type === 'choose-category') {
      if (player === quiz.currentPlayer()) {
        quiz.chooseCategory(message.category);
      }
    } else if (player === this.players.leader()) {
      this.obeyLeader(quiz, message);
    }
  }

  /**
   * Does what the game leader wants.
   *
   * @param quiz The running quiz.
   * @param message What the game leader said.
   */
  private obeyLeader(quiz: Quiz, message: LeaderMessage): void {
    switch (message.type) {
      case 'reveal':
        quiz.reveal();
        break;
      case 'judge': {
        const player = this.players.find(message.playerId);
        if (player) {
          quiz.judge(player, message.verdict);
        }
        break;
      }
      case 'continue':
        quiz.continue();
        break;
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
    return {
      id: player.id(),
      name: player.name(),
      teamId: player.team()?.id ?? null,
      points: this.quiz()?.scoreboard.pointsOf(player) ?? 0,
    };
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
