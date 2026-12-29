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
    const song = { artist: 'Artist', startAtSeconds: 0 };
    const songs = [
      { ...song, title: 'Song One', youtubeVideoId: 'video-1' },
      { ...song, title: 'Song Two', youtubeVideoId: 'video-2' },
    ];
    quizmaster.songbook.set({
      title: 'Party',
      categories: [{ name: 'Rock', songs }],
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

  it('starts only once after a double click, so that the first player keeps the turn', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();
    quizmaster.startQuiz();
    expect(announce().currentPlayer?.name).toBe('Anna');
  });

  it('leads the players through a round without giving away the answer', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();

    expect(hear('2', { type: 'choose-category', category: 'Rock' }).phase).toBe('choosing');
    expect(hear('1', { type: 'choose-category', category: 'Rock' }).phase).toBe('cueing');
    quizmaster.quiz()?.startListening();

    const answering = hear('2', { type: 'buzz' });
    expect(answering.answeringPlayer).toEqual({ id: '2', name: 'Ben', team: null });
    expect(answering.revealedSong).toBeNull();

    vi.advanceTimersByTime(10_000);
    const revealed = announce();
    expect(revealed.revealedSong?.title).toContain('Song');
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

  it('ends the quiz after as many rounds as the host wants', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.rounds.set(1);
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    quizmaster.quiz()?.reveal();
    expect(announce().nextStep).toBe('end');
    expect(hear('1', { type: 'continue' }).phase).toBe('finished');
  });

  it('tells the players their team and finds a place for latecomers', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    hear('3', { type: 'join', playerId: '3', name: 'Cleo' });
    quizmaster.teams.draw(2);
    expect(hear('4', { type: 'join', playerId: '4', name: 'Dan' }).players[3]).toEqual({
      id: '4',
      name: 'Dan',
      team: 'Team B',
    });
  });

  it('gives the players as much time to answer as the host wants', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.answerSeconds.set(20);
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    expect(hear('1', { type: 'buzz' })).toMatchObject({ secondsLeft: 20, answerSeconds: 20 });

    vi.advanceTimersByTime(19_000);
    expect(announce().phase).toBe('answering');
    vi.advanceTimersByTime(1000);
    expect(announce().phase).toBe('revealed');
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
