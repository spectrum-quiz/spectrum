import { Song } from '../songbook/song';
import { PlayerCircle } from './player-circle';
import { Quiz, answerSeconds } from './quiz';

describe('Quiz', () => {
  let players: PlayerCircle;
  let quiz: Quiz;

  /**
   * Creates a song that differs from others only by its title.
   */
  function createSong(title: string): Song {
    return { title, artist: 'Artist', youtubeVideoId: 'djV11Xbc914', startAtSeconds: 0 };
  }

  beforeEach(() => {
    vi.useFakeTimers();
    players = new PlayerCircle();
    players.welcome('1', 'Anna');
    players.welcome('2', 'Ben');
    quiz = new Quiz(
      {
        title: 'Party',
        categories: [
          { name: 'Rock', songs: [createSong('A'), createSong('B')] },
          { name: 'Pop', songs: [createSong('C')] },
        ],
      },
      players,
    );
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

  it('does not start a round with a used-up category', () => {
    playRound('Pop');
    quiz.chooseCategory('Pop');
    expect(quiz.phase()).toBe('choosing');
  });

  it('lets the same player choose again when a song is skipped', () => {
    quiz.chooseCategory('Rock');
    quiz.skipSong();
    expect(quiz.phase()).toBe('choosing');
    expect(quiz.currentPlayer()?.name()).toBe('Anna');
    expect(quiz.categories()[0].songsLeft).toBe(1);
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
