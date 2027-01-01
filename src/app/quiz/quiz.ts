import { computed, signal } from '@angular/core';
import { sortIntoCategories } from '../songbook/category';
import { Song } from '../songbook/song';
import { Songbook } from '../songbook/songbook';
import { CategorySummary } from './category-summary';
import { Countdown } from './countdown';
import { GivenAnswer } from './given-answer';
import { HouseRules } from './house-rules';
import { Player } from './player';
import { PlayerCircle } from './player-circle';
import { QuizNotes } from './quiz-notes';
import { Scoreboard } from './scoreboard';
import { SongDeck } from './song-deck';
import { Verdict, pointsPerVerdict } from './verdict';

/**
 * The steps of the game. A player chooses a category, and then one or more songs from it are
 * played:
 *
 * - `choosing`: one player picks a category.
 * - `cueing`: a song was drawn and is being loaded. Nothing can be heard yet.
 * - `listening`: the music plays and every player may press the buzzer.
 * - `answering`: somebody pressed the buzzer. The music is paused while that player says the
 *   answer. After a moment, somebody else can steal it and then answers instead.
 * - `revealed`: everybody sees which song it was. The game leader decides how many points every
 *   answer is worth.
 *
 * After `revealed`, the game continues with `cueing` if another song from the same category
 * follows, with `choosing` if it is time for a new round, or with `finished` after the last round.
 */
export type QuizPhase = 'choosing' | 'cueing' | 'listening' | 'answering' | 'revealed' | 'finished';

/**
 * What happens after the current song:
 *
 * - `song`: another song from the same category follows.
 * - `category`: a new round begins, in which the next player chooses a category.
 * - `end`: the game is over, because all rounds have been played or there are no songs left.
 */
export type NextStep = 'song' | 'category' | 'end';

/**
 * How many seconds a player can answer undisturbed. After that, others may steal the answer.
 */
export const secondsBeforeStealing = 3;

/**
 * One game from the first to the last song. It knows the rules and decides what may happen when.
 *
 * Every action checks whether it fits the current step and is ignored otherwise. This matters
 * because several people act at the same time: when two players press the buzzer almost
 * simultaneously, the first one wins and the second press has no effect.
 *
 * The quiz cannot hear whether an answer is right. The game leader has to {@link judge} it.
 */
export class Quiz {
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
   * The categories that have already been chosen. As soon as there is no other one left, the list
   * starts again from the beginning.
   */
  private readonly chosenDecks = signal<readonly SongDeck[]>([]);

  /**
   * The video ids of all songs that have already been played, including the current one.
   */
  private readonly playedVideoIds = signal<readonly string[]>([]);

  /**
   * The categories that can be chosen next: those that still have songs and have not been chosen
   * yet. If there are none, all categories with songs can be chosen once more.
   */
  private readonly availableDecks = computed(() => {
    const filledDecks = this.decks.filter((deck) => deck.songsLeft() > 0);
    const freshDecks = filledDecks.filter((deck) => !this.chosenDecks().includes(deck));
    return freshDecks.length > 0 ? freshDecks : filledDecks;
  });

  /**
   * The position of the current song within its category as a changeable value. Only the quiz
   * itself may change it.
   */
  private readonly currentSongNumber = signal(0);

  /**
   * Who has answered the current song and what the game leader thinks about it, as a changeable
   * value. Only the quiz itself may change it.
   */
  private readonly givenAnswers = signal<readonly Pick<GivenAnswer, 'player' | 'verdict'>[]>([]);

  /**
   * The number of completed rounds as a changeable value. Only the quiz itself may change it.
   */
  private readonly completedRounds = signal(0);

  /**
   * The number of the current round. The first round has the number one. A round begins as soon as
   * a player may choose a category.
   */
  readonly roundNumber = computed(() => this.completedRounds() + 1);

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
   * The answers to the current song in the order in which they were given. It is empty if nobody
   * has pressed the buzzer yet. A second answer means that somebody has stolen the first one.
   */
  readonly answers = computed<readonly GivenAnswer[]>(() => {
    const [firstAnswer] = this.givenAnswers();
    return this.givenAnswers().map((answer) => {
      const { player, verdict } = answer;
      const canScore = answer === firstAnswer || firstAnswer.verdict !== 'right';
      const points = canScore ? verdict && pointsPerVerdict[verdict] : 0;
      return { player, verdict, canScore, points };
    });
  });

  /**
   * The player who was the last one to answer the current song, or `null` if nobody has pressed the
   * buzzer yet.
   */
  readonly answeringPlayer = computed(() => this.givenAnswers().at(-1)?.player ?? null);

  /**
   * Everybody who may steal the answer right now. If the {@link rules} allow it, this is possible
   * once per song, as soon as the first player has had {@link secondsBeforeStealing} for
   * themselves. Nobody can steal from their own team.
   */
  readonly possibleThieves = computed<readonly Player[]>(() => {
    if (!this.rules.isStealingAllowed || this.phase() !== 'answering') {
      return [];
    }

    const [firstAnswer, stolenAnswer] = this.givenAnswers();
    const secondsGone = this.rules.answerSeconds - this.secondsLeft();
    if (stolenAnswer || secondsGone < secondsBeforeStealing) {
      return [];
    }

    const team = firstAnswer.player.team();
    return this.players
      .activePlayers()
      .filter((player) => player !== firstAnswer.player && (!team || player.team() !== team));
  });

  /**
   * Whether the game leader still has to decide how good an answer was.
   */
  readonly isAwaitingVerdict = computed(
    () => this.phase() === 'revealed' && this.answers().some(({ points }) => points === null),
  );

  /**
   * The points everybody has collected in this game.
   */
  readonly scoreboard: Scoreboard;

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
   * Whether there is anybody else who could choose a category instead of the {@link currentPlayer}.
   */
  readonly canSkipPlayer = computed(() =>
    this.players.activePlayers().some((player) => player !== this.currentPlayer()),
  );

  /**
   * All categories of the game, how many songs each of them has left and whether it can be chosen
   * next.
   */
  readonly categories = computed<readonly CategorySummary[]>(() =>
    this.decks.map((deck) => ({
      name: deck.name,
      section: deck.section,
      songsLeft: deck.songsLeft(),
      isAvailable: this.availableDecks().includes(deck),
    })),
  );

  /**
   * What happens after the current song.
   */
  readonly nextStep = computed<NextStep>(() => {
    if (this.songNumber() < this.songCount()) {
      return 'song';
    }
    return this.roundNumber() < this.rules.rounds && this.hasSongsLeft() ? 'category' : 'end';
  });

  /**
   * Use {@link start} or {@link resume} to get a game.
   *
   * @param decks One deck of songs per category.
   * @param players The people who take part.
   * @param rules What the group has agreed on for this game.
   * @param roundCount The number of rounds in this game. This is less than the host has asked for
   *   if the songbook does not have enough songs. The game can still end earlier if videos are
   *   broken or if some songs belong to several categories.
   */
  private constructor(
    private readonly decks: readonly SongDeck[],
    private readonly players: PlayerCircle,
    readonly rules: HouseRules,
    readonly roundCount: number,
  ) {
    this.scoreboard = new Scoreboard(players);
  }

  /**
   * Starts a new game and gives the turn to the first player.
   *
   * @param songbook The songs to play with.
   * @param players The people who take part.
   * @param rules What the group has agreed on for this game.
   * @returns The game. The first player may choose a category right away.
   */
  static start(songbook: Songbook, players: PlayerCircle, rules: HouseRules): Quiz {
    const decks = sortIntoCategories(songbook.songs).map((category) => new SongDeck(category));
    const roundsOfAllDecks = decks
      .map((deck) => Math.ceil(deck.songsLeft() / rules.songsPerCategory))
      .reduce((sum, rounds) => sum + rounds, 0);
    const roundCount = Math.min(rules.rounds, songbook.songs.length, roundsOfAllDecks);
    players.passTurn();
    return new Quiz(decks, players, rules, roundCount);
  }

  /**
   * Continues a game that was interrupted. If this happened while the players were guessing, the
   * same song is played again from its start and everybody may press the buzzer again.
   *
   * @param notes What was written down before the interruption.
   * @param songbook The songs the game was started with.
   * @param players The people who take part. Their turns must already be restored.
   * @returns The game.
   */
  static resume(notes: QuizNotes, songbook: Songbook, players: PlayerCircle): Quiz {
    const decks = sortIntoCategories(songbook.songs).map((category) => new SongDeck(category));
    songbook.songs
      .filter(({ youtubeVideoId }) => notes.playedVideoIds.includes(youtubeVideoId))
      .forEach((song) => decks.forEach((deck) => deck.remove(song)));
    const quiz = new Quiz(decks, players, notes.rules, notes.roundCount);
    quiz.completedRounds.set(notes.completedRounds);
    quiz.drawnFrom.set(decks.find((deck) => deck.name === notes.categoryName) ?? null);
    quiz.chosenDecks.set(decks.filter((deck) => notes.chosenCategories.includes(deck.name)));
    quiz.playedVideoIds.set(notes.playedVideoIds);
    quiz.drawnSong.set(notes.song);
    quiz.currentSongNumber.set(notes.songNumber);

    const wasGuessing = notes.phase === 'listening' || notes.phase === 'answering';
    quiz.currentPhase.set(wasGuessing ? 'cueing' : notes.phase);
    if (!wasGuessing) {
      const answers = notes.answers.flatMap(({ playerId, verdict }) => {
        const player = players.find(playerId);
        return player ? [{ player, verdict }] : [];
      });
      quiz.givenAnswers.set(answers);
    }
    quiz.scoreboard.restore(notes.scores);
    return quiz;
  }

  /**
   * Writes down everything that is needed to continue the game later.
   *
   * @returns The notes. Pass them to {@link resume} to continue.
   */
  takeNotes(): QuizNotes {
    return {
      rules: this.rules,
      roundCount: this.roundCount,
      completedRounds: this.completedRounds(),
      playedVideoIds: this.playedVideoIds(),
      chosenCategories: this.chosenDecks().map((deck) => deck.name),
      phase: this.phase(),
      song: this.song(),
      categoryName: this.categoryName(),
      songNumber: this.songNumber(),
      answers: this.givenAnswers().map(({ player, verdict }) => ({
        playerId: player.id(),
        verdict,
      })),
      scores: this.scoreboard.takeNotes(),
    };
  }

  /**
   * Chooses a category and draws the first song from it. Works only while a category is being
   * chosen. Every category can be chosen once. When all have been chosen, they can all be chosen
   * again.
   *
   * @param name Name of the chosen category. Unknown, used-up and already chosen categories are
   *   ignored.
   */
  chooseCategory(name: string): void {
    const deck = this.availableDecks().find((candidate) => candidate.name === name);
    if (this.phase() !== 'choosing' || !deck) {
      return;
    }

    // Somebody can only choose a category again if all others have been chosen, too.
    this.chosenDecks.update((decks) => (decks.includes(deck) ? [deck] : [...decks, deck]));
    this.drawnFrom.set(deck);
    this.currentSongNumber.set(1);
    this.cueSong(deck);
  }

  /**
   * Lets the next player choose a category instead of the current one, for example because the
   * battery of a phone is empty. Works only while a category is being chosen.
   */
  skipPlayer(): void {
    if (this.phase() === 'choosing') {
      this.players.passTurn();
    }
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
   * then has as many seconds as the {@link rules} allow before the song is revealed automatically.
   * Somebody who still has to choose a team cannot take part yet.
   *
   * @param player The person who pressed the buzzer.
   */
  buzz(player: Player): void {
    if (this.phase() === 'listening' && !this.players.isUndecided(player)) {
      this.giveTheFloorTo(player);
    }
  }

  /**
   * Lets a player answer who thinks that the first answer is wrong. They get the full time. Works
   * only for the {@link possibleThieves}, so the first one of them wins.
   *
   * The first answer still counts first. The thief can only get points if it was not completely
   * right.
   *
   * @param player The person who wants to steal the answer.
   */
  steal(player: Player): void {
    if (this.possibleThieves().includes(player)) {
      this.giveTheFloorTo(player);
    }
  }

  /**
   * Shows everybody which song it was. Usually this happens automatically, but it can also be
   * triggered early, for example when nobody knows the song. If another round follows, the turn is
   * passed on to the next player.
   */
  reveal(): void {
    if (this.phase() !== 'listening' && this.phase() !== 'answering') {
      return;
    }

    this.answerTimer.stop();
    if (this.nextStep() === 'category') {
      this.players.passTurn();
    }
    this.currentPhase.set('revealed');
  }

  /**
   * Gives a player the points their answer is worth. Works only while the song is revealed. The
   * decision can be changed until the game goes on. The new points then replace the old ones, also
   * those of somebody who has stolen the answer.
   *
   * @param player The person who has answered. Anybody else is ignored.
   * @param verdict How good the answer was.
   */
  judge(player: Player, verdict: Verdict): void {
    if (this.phase() !== 'revealed') {
      return;
    }

    const previousAnswers = this.answers();
    this.givenAnswers.update((answers) =>
      answers.map((answer) => (answer.player === player ? { player, verdict } : answer)),
    );
    this.answers().forEach((answer, index) => {
      const previousPoints = previousAnswers[index].points ?? 0;
      this.scoreboard.add(answer.player, (answer.points ?? 0) - previousPoints);
    });
  }

  /**
   * Throws the current song away without revealing it, for example because its video cannot be
   * played. Another song from the same category takes its place, so the broken one does not count.
   *
   * If the category has no songs left, the round is over. It does not count if not a single song
   * from the category could be heard, so the same player chooses again.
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
    if (this.songNumber() === 1) {
      this.startRound();
      return;
    }
    if (this.nextStep() === 'category') {
      this.players.passTurn();
    }
    this.finishRound();
  }

  /**
   * Leaves the revealed answer and does whatever {@link nextStep} says. An answer that nobody has
   * judged does not get any points.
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
      this.finishRound();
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
   * Lets a player say the answer and starts the timer.
   *
   * @param player The person who may speak now.
   */
  private giveTheFloorTo(player: Player): void {
    this.givenAnswers.update((answers) => [...answers, { player, verdict: null }]);
    this.currentPhase.set('answering');
    this.answerTimer.start(this.rules.answerSeconds, () => this.reveal());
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
      this.playedVideoIds.update((ids) => [...ids, song.youtubeVideoId]);
    }
    this.drawnSong.set(song);
    this.givenAnswers.set([]);
    this.currentPhase.set('cueing');
  }

  /**
   * Counts the current round as completed and goes on with the next one.
   */
  private finishRound(): void {
    this.completedRounds.update((rounds) => rounds + 1);
    this.startRound();
  }

  /**
   * Lets the player who has the turn choose a category, or ends the game if all rounds have been
   * played or there are no songs left.
   */
  private startRound(): void {
    const isPossible = this.completedRounds() < this.rules.rounds && this.hasSongsLeft();
    this.currentPhase.set(isPossible ? 'choosing' : 'finished');
  }

  /**
   * Checks whether there is anything left to play.
   *
   * @returns `true` if at least one category still has songs.
   */
  private hasSongsLeft(): boolean {
    return this.decks.some((deck) => deck.songsLeft() > 0);
  }
}
