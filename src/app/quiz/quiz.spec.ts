import { Song } from '../songbook/song';
import { Songbook } from '../songbook/songbook';
import { PlayerCircle } from './player-circle';
import { Quiz, secondsBeforeStealing } from './quiz';

describe('Quiz', () => {
  const answerSeconds = 15;
  const songbook: Songbook = {
    title: 'Party',
    songs: [createSong('A', 'Rock'), createSong('B', 'Rock'), createSong('C', 'Pop')],
  };
  let players: PlayerCircle;
  let quiz: Quiz;

  /**
   * Starts a game with the songs of the {@link songbook}.
   */
  function createQuiz(songsPerCategory: number, rounds = 50, isStealingAllowed = true): Quiz {
    const rules = { rounds, songsPerCategory, answerSeconds, isStealingAllowed };
    return Quiz.start(songbook, players, rules);
  }

  /**
   * Creates a song that differs from others only by its title and genres.
   */
  function createSong(title: string, ...genres: string[]): Song {
    const youtubeVideoId = `video-${title}`;
    return { title, artist: 'Artist', youtubeVideoId, startAtSeconds: 0, genres, tags: [] };
  }

  beforeEach(() => {
    vi.useFakeTimers();
    players = new PlayerCircle();
    players.welcome('1', 'Anna');
    players.welcome('2', 'Ben');
    quiz = createQuiz(1);
  });

  afterEach(() => vi.useRealTimers());

  /**
   * Plays one complete round in which nobody presses the buzzer.
   */
  function playRound(category: string): string | undefined {
    quiz.chooseCategory(category);
    quiz.startListening();
    quiz.reveal();
    const title = quiz.song()?.title;
    quiz.continue();
    return title;
  }

  it('reveals the answer automatically when the time to answer is over', () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('2')!);
    expect(quiz.phase()).toBe('answering');
    expect(quiz.secondsLeft()).toBe(answerSeconds);

    vi.advanceTimersByTime((answerSeconds - 1) * 1000);
    expect(quiz.phase()).toBe('answering');
    expect(quiz.secondsLeft()).toBe(1);

    vi.advanceTimersByTime(1000);
    expect(quiz.phase()).toBe('revealed');
  });

  it('accepts only the first buzz', () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('2')!);
    vi.advanceTimersByTime(3000);
    quiz.buzz(players.find('1')!);
    expect(quiz.answeringPlayer()?.name()).toBe('Ben');
    expect(quiz.secondsLeft()).toBe(answerSeconds - 3);
  });

  it('lets everybody press the buzzer, no matter which team has the turn', () => {
    players.welcome('3', 'Cleo');
    players.teams.prepare();
    const [teamA, teamB] = players.teams.teams();
    [players.find('1')!, players.find('3')!].forEach((player) => player.team.set(teamA));
    players.find('2')!.team.set(teamB);
    for (const id of ['1', '2', '3']) {
      quiz = createQuiz(1);
      quiz.chooseCategory('Rock');
      quiz.startListening();
      quiz.buzz(players.find(id)!);
      expect(quiz.answeringPlayer()?.id()).toBe(id);
      quiz.stop();
    }
  });

  it('ignores the buzzer of players who have not chosen a team yet', () => {
    players.teams.prepare();
    players.find('1')!.team.set(players.teams.teams()[0]);
    expect(quiz.canSkipPlayer()).toBe(false);
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('2')!);
    expect(quiz.phase()).toBe('listening');
    quiz.buzz(players.find('1')!);
    expect(quiz.phase()).toBe('answering');
  });

  it('gives the player who has answered as many points as the answer is worth', () => {
    const ben = players.find('2')!;
    for (const [verdict, points] of [
      ['right', 2],
      ['half-right', 3],
      ['wrong', 3],
    ] as const) {
      quiz.chooseCategory(quiz.categories().find(({ isAvailable }) => isAvailable)!.name);
      quiz.startListening();
      quiz.buzz(ben);
      quiz.judge(ben, verdict);
      expect(quiz.answers()[0].verdict).toBeNull();
      quiz.reveal();
      expect(quiz.isAwaitingVerdict()).toBe(true);
      quiz.judge(ben, verdict);
      expect(quiz.isAwaitingVerdict()).toBe(false);
      expect(quiz.scoreboard.pointsOf(ben)).toBe(points);
      quiz.continue();
    }
    expect(quiz.phase()).toBe('finished');
    expect(quiz.scoreboard.winners().map(({ name }) => name)).toEqual(['Ben']);
  });

  it('replaces the points if the game leader decides differently', () => {
    const ben = players.find('2')!;
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(ben);
    quiz.reveal();
    const points = (['right', 'half-right', 'wrong', 'right', 'right'] as const).map((verdict) => {
      quiz.judge(ben, verdict);
      return quiz.scoreboard.pointsOf(ben);
    });
    expect(points).toEqual([2, 1, 0, 2, 2]);
  });

  it('does not wait for a decision if nobody has answered', () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.reveal();
    expect(quiz.isAwaitingVerdict()).toBe(false);
    quiz.judge(players.find('1')!, 'right');
    expect(quiz.answers()).toEqual([]);
    expect(quiz.scoreboard.winners()).toEqual([]);
  });

  describe('when somebody wants to steal the answer', () => {
    /**
     * Plays a song and lets Anna answer until others may steal.
     */
    function letAnnaAnswer(): void {
      quiz.chooseCategory('Rock');
      quiz.startListening();
      quiz.buzz(players.find('1')!);
      vi.advanceTimersByTime(secondsBeforeStealing * 1000);
    }

    /**
     * Lists the names of everybody who may steal the answer at the moment.
     */
    function listThieves(): string[] {
      return quiz.possibleThieves().map(({ name }) => name());
    }

    it('gives the first player a moment for themselves', () => {
      const ben = players.find('2')!;
      quiz.steal(ben);
      quiz.chooseCategory('Rock');
      quiz.startListening();
      quiz.steal(ben);
      expect(quiz.phase()).toBe('listening');

      quiz.buzz(players.find('1')!);
      vi.advanceTimersByTime(secondsBeforeStealing * 1000 - 1);
      expect(listThieves()).toEqual([]);
      quiz.steal(ben);
      expect(quiz.answeringPlayer()?.name()).toBe('Anna');

      vi.advanceTimersByTime(1);
      expect(listThieves()).toEqual(['Ben']);
      quiz.steal(ben);
      expect(quiz.answeringPlayer()).toBe(ben);
      expect(quiz.phase()).toBe('answering');
    });

    it('gives the thief the full time, and nobody can steal it back', () => {
      players.welcome('3', 'Cleo');
      letAnnaAnswer();
      expect(listThieves()).toEqual(['Ben', 'Cleo']);
      quiz.steal(players.find('2')!);
      expect(quiz.secondsLeft()).toBe(answerSeconds);

      vi.advanceTimersByTime((answerSeconds - 1) * 1000);
      expect(listThieves()).toEqual([]);
      quiz.steal(players.find('1')!);
      quiz.steal(players.find('3')!);
      expect(quiz.answers().map(({ player }) => player.name())).toEqual(['Anna', 'Ben']);
      vi.advanceTimersByTime(1000);
      expect(quiz.phase()).toBe('revealed');
      expect(listThieves()).toEqual([]);
    });

    it('lets nobody steal if the group has agreed to play without it', () => {
      quiz = createQuiz(1, 50, false);
      letAnnaAnswer();
      expect(listThieves()).toEqual([]);
      quiz.steal(players.find('2')!);
      expect(quiz.answeringPlayer()?.name()).toBe('Anna');
    });

    it('protects players from their own team, and from people without a team', () => {
      players.welcome('3', 'Cleo');
      players.welcome('4', 'Dan');
      players.teams.prepare();
      const [teamA, teamB] = players.teams.teams();
      players.find('1')!.team.set(teamA);
      players.find('2')!.team.set(teamA);
      players.find('3')!.team.set(teamB);
      letAnnaAnswer();
      expect(listThieves()).toEqual(['Cleo']);
      quiz.steal(players.find('2')!);
      quiz.steal(players.find('4')!);
      expect(quiz.answeringPlayer()?.name()).toBe('Anna');
    });

    it('gives the thief points only if the first answer was not completely right', () => {
      const [anna, ben] = [players.find('1')!, players.find('2')!];
      const readPoints = () => [anna, ben].map((player) => quiz.scoreboard.pointsOf(player));
      letAnnaAnswer();
      quiz.steal(ben);
      quiz.reveal();

      quiz.judge(anna, 'half-right');
      expect(quiz.isAwaitingVerdict()).toBe(true);
      quiz.judge(ben, 'right');
      expect(quiz.isAwaitingVerdict()).toBe(false);
      expect(readPoints()).toEqual([1, 2]);

      quiz.judge(anna, 'right');
      expect(readPoints()).toEqual([2, 0]);
      expect(quiz.answers()[1]).toMatchObject({ canScore: false, points: 0 });
      quiz.judge(anna, 'wrong');
      expect(readPoints()).toEqual([0, 2]);
    });

    it('does not ask for a decision about the thief if the first answer was right', () => {
      letAnnaAnswer();
      quiz.steal(players.find('2')!);
      quiz.reveal();
      quiz.judge(players.find('1')!, 'right');
      expect(quiz.isAwaitingVerdict()).toBe(false);
    });

    it('forgets the answers when the next song begins', () => {
      letAnnaAnswer();
      quiz.steal(players.find('2')!);
      quiz.reveal();
      quiz.continue();
      quiz.chooseCategory('Pop');
      expect(quiz.answers()).toEqual([]);
    });
  });

  it('ignores the buzzer while no music can be heard', () => {
    quiz.buzz(players.find('1')!);
    expect(quiz.phase()).toBe('choosing');
    quiz.chooseCategory('Rock');
    quiz.buzz(players.find('1')!);
    expect(quiz.phase()).toBe('cueing');
  });

  it('lets the players take turns in choosing', () => {
    expect(quiz.currentPlayer()?.name()).toBe('Anna');
    playRound('Rock');
    expect(quiz.currentPlayer()?.name()).toBe('Ben');
    playRound('Pop');
    expect(quiz.currentPlayer()?.name()).toBe('Anna');
  });

  it('lets the next player choose if somebody cannot', () => {
    expect(quiz.canSkipPlayer()).toBe(true);
    quiz.skipPlayer();
    expect(quiz.currentPlayer()?.name()).toBe('Ben');
    quiz.chooseCategory('Rock');
    quiz.skipPlayer();
    expect(quiz.currentPlayer()?.name()).toBe('Ben');

    players.find('1')?.leave();
    expect(quiz.canSkipPlayer()).toBe(false);
  });

  it('plays every song once and then finishes', () => {
    const titles = [playRound('Rock'), playRound('Pop'), playRound('Rock')];
    expect(titles.sort()).toEqual(['A', 'B', 'C']);
    expect(quiz.phase()).toBe('finished');
  });

  it('ends after the last round, even if there are songs left', () => {
    quiz = createQuiz(1, 2);
    expect([quiz.roundNumber(), quiz.roundCount]).toEqual([1, 2]);
    playRound('Rock');
    expect([quiz.phase(), quiz.roundNumber()]).toEqual(['choosing', 2]);

    quiz.chooseCategory('Pop');
    quiz.startListening();
    quiz.reveal();
    expect(quiz.nextStep()).toBe('end');
    quiz.continue();
    expect(quiz.phase()).toBe('finished');
  });

  it('knows how many rounds are possible with the songbook', () => {
    expect(createQuiz(1).roundCount).toBe(3);
    expect(createQuiz(2).roundCount).toBe(2);
  });

  it('never plays a song twice, even if it belongs to several categories', () => {
    const rules = { rounds: 50, songsPerCategory: 1, answerSeconds, isStealingAllowed: true };
    const songs = [createSong('A', 'Rock', 'Party'), createSong('B', 'Party')];
    quiz = Quiz.start({ title: 'Party', songs }, players, rules);
    expect(quiz.roundCount).toBe(2);
    expect([playRound('Rock'), playRound('Party')]).toEqual(['A', 'B']);
    expect(quiz.phase()).toBe('finished');
  });

  it('offers every category only once until all of them have been chosen', () => {
    const songs = ['A', 'B', 'C', 'D'].map((title, index) =>
      createSong(title, index < 2 ? 'Rock' : 'Pop'),
    );
    const rules = { rounds: 50, songsPerCategory: 1, answerSeconds, isStealingAllowed: true };
    quiz = Quiz.start({ title: 'Party', songs }, players, rules);
    const findAvailable = () =>
      quiz.categories().flatMap(({ name, isAvailable }) => (isAvailable ? [name] : []));

    expect(findAvailable()).toEqual(['Rock', 'Pop']);
    playRound('Rock');
    expect(findAvailable()).toEqual(['Pop']);
    quiz.chooseCategory('Rock');
    expect(quiz.phase()).toBe('choosing');

    playRound('Pop');
    expect(findAvailable()).toEqual(['Rock', 'Pop']);
    playRound('Pop');
    expect(findAvailable()).toEqual(['Rock']);
    playRound('Rock');
    expect(quiz.phase()).toBe('finished');
  });

  it('does not skip anybody between two games', () => {
    quiz = createQuiz(1, 1);
    const lastPlayer = quiz.currentPlayer();
    playRound('Rock');
    quiz = createQuiz(1, 1);
    expect(quiz.currentPlayer()).not.toBe(lastPlayer);
  });

  it('does not start a round with a used-up category', () => {
    playRound('Pop');
    quiz.chooseCategory('Pop');
    expect(quiz.phase()).toBe('choosing');
  });

  it('replaces a skipped song without counting it', () => {
    quiz.chooseCategory('Rock');
    const brokenSong = quiz.song();
    quiz.skipSong();
    expect(quiz.phase()).toBe('cueing');
    expect(quiz.song()).not.toBe(brokenSong);
    expect(quiz.songNumber()).toBe(1);
  });

  it('lets the same player choose again if a category contains only broken songs', () => {
    quiz.chooseCategory('Pop');
    quiz.skipSong();
    expect(quiz.phase()).toBe('choosing');
    expect(quiz.currentPlayer()?.name()).toBe('Anna');
    expect(quiz.roundNumber()).toBe(1);
  });

  describe('with several songs per category', () => {
    beforeEach(() => {
      players = new PlayerCircle();
      players.welcome('1', 'Anna');
      players.welcome('2', 'Ben');
      quiz = createQuiz(2);
    });

    /**
     * Lets the current song play and reveals it.
     */
    function revealSong(): void {
      quiz.startListening();
      quiz.reveal();
    }

    it('stays in the category until all songs have been played', () => {
      quiz.chooseCategory('Rock');
      expect([quiz.songNumber(), quiz.songCount()]).toEqual([1, 2]);
      revealSong();
      expect(quiz.nextStep()).toBe('song');
      expect(quiz.currentPlayer()?.name()).toBe('Anna');

      quiz.continue();
      expect(quiz.phase()).toBe('cueing');
      expect(quiz.categoryName()).toBe('Rock');
      expect([quiz.songNumber(), quiz.songCount()]).toEqual([2, 2]);
      revealSong();
      expect(quiz.nextStep()).toBe('category');
      expect(quiz.currentPlayer()?.name()).toBe('Ben');

      quiz.continue();
      expect(quiz.phase()).toBe('choosing');
    });

    it('switches earlier if the category has fewer songs', () => {
      quiz.chooseCategory('Pop');
      expect(quiz.songCount()).toBe(1);
      revealSong();
      expect(quiz.nextStep()).toBe('category');
      expect(quiz.currentPlayer()?.name()).toBe('Ben');
    });

    it('passes the turn on if the last song of a started category is broken', () => {
      quiz.chooseCategory('Rock');
      revealSong();
      quiz.continue();
      quiz.skipSong();
      expect(quiz.phase()).toBe('choosing');
      expect(quiz.currentPlayer()?.name()).toBe('Ben');
    });

    it('announces the end of the game', () => {
      quiz.chooseCategory('Pop');
      revealSong();
      quiz.continue();
      quiz.chooseCategory('Rock');
      revealSong();
      quiz.continue();
      revealSong();
      expect(quiz.nextStep()).toBe('end');
      quiz.continue();
      expect(quiz.phase()).toBe('finished');
    });
  });

  it('does not reveal anything after the game was stopped', () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('1')!);
    quiz.stop();
    vi.advanceTimersByTime(answerSeconds * 1000);
    expect(quiz.phase()).toBe('finished');
  });

  describe('after an interruption', () => {
    /**
     * Continues the current game from its notes, like after the page was reloaded.
     *
     * @returns The song that was played before the interruption.
     */
    function interrupt(): Song | null {
      const notes = quiz.takeNotes();
      quiz.stop();
      quiz = Quiz.resume(structuredClone(notes), songbook, players);
      return notes.song;
    }

    it('lets the same player choose', () => {
      playRound('Rock');
      interrupt();
      expect(quiz.phase()).toBe('choosing');
      expect(quiz.roundNumber()).toBe(2);
      expect(quiz.roundCount).toBe(3);
      expect(quiz.currentPlayer()?.name()).toBe('Ben');
      expect(quiz.categories()).toEqual([
        { name: 'Rock', section: 'genres', songsLeft: 1, isAvailable: false },
        { name: 'Pop', section: 'genres', songsLeft: 1, isAvailable: true },
      ]);
    });

    it('plays the same song again and lets everybody buzz', () => {
      quiz.chooseCategory('Rock');
      quiz.startListening();
      quiz.buzz(players.find('1')!);
      const song = interrupt();
      expect(quiz.phase()).toBe('cueing');
      expect(quiz.song()).toEqual(song);
      expect(quiz.categoryName()).toBe('Rock');
      expect(quiz.answeringPlayer()).toBeNull();

      quiz.startListening();
      quiz.reveal();
      quiz.continue();
      playRound('Pop');
      expect([song?.title, playRound('Rock')].sort()).toEqual(['A', 'B']);
    });

    it('still shows the answer if it was already revealed, and keeps all points', () => {
      const ben = players.find('2')!;
      quiz.chooseCategory('Rock');
      quiz.startListening();
      quiz.buzz(ben);
      quiz.reveal();
      const song = interrupt();
      expect(quiz.phase()).toBe('revealed');
      expect(quiz.song()).toEqual(song);
      expect(quiz.answeringPlayer()).toBe(ben);
      expect(quiz.isAwaitingVerdict()).toBe(true);

      quiz.judge(ben, 'right');
      interrupt();
      expect(quiz.answers()[0].verdict).toBe('right');
      quiz.judge(ben, 'half-right');
      expect(quiz.scoreboard.pointsOf(ben)).toBe(1);

      quiz.continue();
      expect(quiz.phase()).toBe('choosing');
      expect(quiz.roundNumber()).toBe(2);
    });
  });
});
