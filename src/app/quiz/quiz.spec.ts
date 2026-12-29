import { Song } from '../songbook/song';
import { PlayerCircle } from './player-circle';
import { Quiz } from './quiz';

describe('Quiz', () => {
  const answerSeconds = 15;
  let players: PlayerCircle;
  let quiz: Quiz;

  /**
   * Starts a game with three songs in two categories.
   */
  function createQuiz(songsPerCategory: number): Quiz {
    return new Quiz(
      {
        title: 'Party',
        categories: [
          { name: 'Rock', songs: [createSong('A'), createSong('B')] },
          { name: 'Pop', songs: [createSong('C')] },
        ],
      },
      players,
      { songsPerCategory, answerSeconds },
    );
  }

  /**
   * Creates a song that differs from others only by its title.
   */
  function createSong(title: string): Song {
    return { title, artist: 'Artist', youtubeVideoId: `video-${title}`, startAtSeconds: 0 };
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
    playRound('Rock');
    expect(quiz.currentPlayer()?.name()).toBe('Anna');
  });

  it('plays every song once and then finishes', () => {
    const titles = [playRound('Rock'), playRound('Rock'), playRound('Pop')];
    expect(titles.sort()).toEqual(['A', 'B', 'C']);
    expect(quiz.phase()).toBe('finished');
  });

  it('never plays a song twice, even if it belongs to several categories', () => {
    const [a, b] = [createSong('A'), createSong('B')];
    const categories = [
      { name: 'Rock', songs: [a] },
      { name: 'Party', songs: [a, b] },
    ];
    const rules = { songsPerCategory: 1, answerSeconds };
    quiz = new Quiz({ title: 'Party', categories }, players, rules);
    expect([playRound('Rock'), playRound('Party')]).toEqual(['A', 'B']);
    expect(quiz.phase()).toBe('finished');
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
});
