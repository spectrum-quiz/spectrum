import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { GameSnapshot } from '../room/game-snapshot';
import { PlayerMessage } from '../room/player-message';
import { ReceivedMessage, Room } from '../room/room';
import { Quizmaster } from './quizmaster';

describe('Quizmaster', () => {
  const messages = new Subject<ReceivedMessage>();
  const departures = new Subject<string>();
  let announcements: GameSnapshot[];
  let quizmaster: Quizmaster;

  beforeEach(() => {
    vi.useFakeTimers();
    announcements = [];
    const room = {
      messages,
      departures,
      announce: (snapshot: GameSnapshot) => announcements.push(snapshot),
    };
    TestBed.configureTestingModule({
      providers: [Quizmaster, { provide: Room, useValue: room }],
    });
    quizmaster = TestBed.inject(Quizmaster);
    const song = { title: 'Song', artist: 'Artist', youtubeVideoId: 'x', startAtSeconds: 0 };
    quizmaster.songbook.set({
      title: 'Party',
      categories: [{ name: 'Rock', songs: [song, song] }],
    });
  });

  afterEach(() => vi.useRealTimers());

  /**
   * Pretends that a player said something and returns what is announced afterwards.
   */
  function hear(playerId: string, message: PlayerMessage): GameSnapshot {
    messages.next({ playerId, message });
    return announce();
  }

  /**
   * Waits for the pending announcement and returns it.
   */
  function announce(): GameSnapshot {
    TestBed.tick();
    return announcements.at(-1)!;
  }

  it('needs a player before the quiz can start', () => {
    quizmaster.startQuiz();
    expect(quizmaster.quiz()).toBeNull();
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.startQuiz();
    expect(announce().phase).toBe('choosing');
  });

  it('leads the players through a round without giving away the answer', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();

    expect(hear('2', { type: 'choose-category', category: 'Rock' }).phase).toBe('choosing');
    expect(hear('1', { type: 'choose-category', category: 'Rock' }).phase).toBe('cueing');
    quizmaster.quiz()?.startListening();

    const answering = hear('2', { type: 'buzz' });
    expect(answering.answeringPlayer).toEqual({ id: '2', name: 'Ben' });
    expect(answering.revealedSong).toBeNull();

    vi.advanceTimersByTime(10_000);
    const revealed = announce();
    expect(revealed.revealedSong?.title).toBe('Song');
    expect(revealed.currentPlayer?.name).toBe('Ben');

    expect(hear('1', { type: 'continue' }).phase).toBe('revealed');
    expect(hear('2', { type: 'continue' }).phase).toBe('choosing');
  });

  it('returns to the lobby with the same players', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.startQuiz();
    quizmaster.endQuiz();
    expect(announce().phase).toBe('lobby');
    expect(quizmaster.isReady()).toBe(true);
    departures.next('1');
    expect(quizmaster.isReady()).toBe(false);
  });

  it('lowers the number of songs per category if the songbook is too small', () => {
    const [{ songs }] = quizmaster.songbook()!.categories;
    expect(quizmaster.songsPerCategory()).toBe(1);
    quizmaster.songsPerCategory.set(2);
    quizmaster.songbook.set({ title: 'Small', categories: [{ name: 'Pop', songs: [songs[0]] }] });
    expect(quizmaster.songsPerCategory()).toBe(1);
  });

  it('plays as many songs per category as the host wants', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.songsPerCategory.set(2);
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    quizmaster.quiz()?.reveal();
    expect(announce().nextStep).toBe('song');
    expect(hear('1', { type: 'continue' }).phase).toBe('cueing');
  });
});
