import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { GameSnapshot } from '../room/game-snapshot';
import { PlayerMessage } from '../room/player-message';
import { ReceivedMessage, Room } from '../room/room';
import { RoomKey } from '../room/room-key';
import { GameNotes, Logbook } from './logbook';
import { Quizmaster } from './quizmaster';

describe('Quizmaster', () => {
  const messages = new Subject<ReceivedMessage>();
  const departures = new Subject<string>();
  let room: Pick<Room, 'doorkeeper'>;
  let announcements: GameSnapshot[];
  let quizmaster: Quizmaster;
  let latestNotes: GameNotes | null;

  beforeEach(() => {
    vi.useFakeTimers();
    latestNotes = null;
    loadPage();
    const song = { artist: 'Artist', startAtSeconds: 0, genres: ['Rock'], tags: [] };
    const songs = [
      { ...song, title: 'Song One', youtubeVideoId: 'video-1' },
      { ...song, title: 'Song Two', youtubeVideoId: 'video-2' },
    ];
    quizmaster.songbook.set({ title: 'Party', songs });
  });

  afterEach(() => vi.useRealTimers());

  /**
   * Opens the page on the host screen. If it is not the first time, this is the same as reloading
   * it.
   */
  function loadPage(): void {
    announcements = [];
    const key = signal<RoomKey | null>(null);
    const fakeRoom = {
      doorkeeper: () => true,
      messages,
      departures,
      announce: (snapshot: GameSnapshot) => announcements.push(snapshot),
      key,
      open: (newKey = { code: 'KQTB', secret: 'secret' }) => key.set(newKey),
    };
    room = fakeRoom;
    const logbook = {
      open: () => Promise.resolve(latestNotes),
      write: (notes: GameNotes) => (latestNotes = structuredClone(notes)),
    };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        Quizmaster,
        { provide: Room, useValue: fakeRoom },
        { provide: Logbook, useValue: logbook },
      ],
    });
    quizmaster = TestBed.inject(Quizmaster);
  }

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
    expect(answering.answers).toMatchObject([{ player: { id: '2', name: 'Ben' }, points: null }]);
    expect(answering.revealedSong).toBeNull();

    vi.advanceTimersByTime(10_000);
    const revealed = announce();
    expect(revealed.revealedSong?.title).toContain('Song');
    expect(revealed.currentPlayer?.name).toBe('Ben');

    expect(hear('2', { type: 'continue' }).phase).toBe('revealed');
    expect(hear('1', { type: 'continue' }).phase).toBe('choosing');
  });

  it('lets only the game leader reveal the answer', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.players.appointLeader(quizmaster.players.find('2')!);
    quizmaster.startQuiz();
    expect(announce().leader?.name).toBe('Ben');
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    expect(hear('1', { type: 'reveal' }).phase).toBe('listening');
    expect(hear('2', { type: 'reveal' }).phase).toBe('revealed');
  });

  it('gives points only if the game leader says so, and starts at zero in the next quiz', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    hear('2', { type: 'buzz' });
    hear('1', { type: 'reveal' });

    const readPoints = ({ players }: GameSnapshot) => players.map(({ points }) => points);
    const decision = { type: 'judge', playerId: '2', verdict: 'right' } as const;
    expect(readPoints(hear('2', decision))).toEqual([0, 0]);
    expect(readPoints(hear('1', { ...decision, playerId: 'nobody' }))).toEqual([0, 0]);
    const judged = hear('1', decision);
    expect(judged.answers).toMatchObject([{ verdict: 'right', points: 2 }]);
    expect(readPoints(judged)).toEqual([0, 2]);

    quizmaster.endQuiz();
    quizmaster.startQuiz();
    expect(readPoints(announce())).toEqual([0, 0]);
  });

  it('tells the phones who may steal the answer', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    hear('1', { type: 'buzz' });
    expect(hear('2', { type: 'steal' }).answers).toHaveLength(1);

    vi.advanceTimersByTime(3000);
    expect(announce().possibleThieves).toEqual(['2']);
    expect(hear('2', { type: 'buzz' }).answers).toHaveLength(1);
    const stolen = hear('2', { type: 'steal' });
    expect(stolen.answers.map(({ player }) => player.name)).toEqual(['Anna', 'Ben']);
    expect(stolen.possibleThieves).toEqual([]);
    expect(stolen.revealedSong).toBeNull();
  });

  it('gives players their points back if they return with another phone', () => {
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    hear('2', { type: 'buzz' });
    hear('1', { type: 'reveal' });
    hear('1', { type: 'judge', playerId: '2', verdict: 'right' });

    const newPhone = { type: 'join', playerId: '3', name: 'Ben' } as const;
    expect(room.doorkeeper(newPhone)).toBe(false);
    departures.next('2');
    expect(room.doorkeeper(newPhone)).toBe(true);
    const { players, answers, currentPlayer } = hear('3', newPhone);
    expect(players.map(({ id, points }) => [id, points])).toEqual([
      ['1', 0],
      ['3', 2],
    ]);
    expect([answers[0].player.id, currentPlayer?.id]).toEqual(['3', '3']);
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

  it('lets the players choose their team and switch until the quiz starts', () => {
    quizmaster.players.teams.prepare();
    const [teamA, teamB] = quizmaster.players.teams.teams();
    teamB.customName.set('The Queens');
    const joined = hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    expect(joined.teams).toEqual([
      { id: teamA.id, name: 'Team A' },
      { id: teamB.id, name: 'The Queens' },
    ]);
    expect(joined.players[0].teamId).toBeNull();
    expect(quizmaster.isReady()).toBe(false);
    expect(quizmaster.hint()).toBe('1 player is still choosing a team.');

    for (const team of [teamA, teamB]) {
      const { players } = hear('1', { type: 'choose-team', teamId: team.id });
      expect(players[0].teamId).toBe(team.id);
    }
    hear('1', { type: 'choose-team', teamId: 'unknown' });
    expect(quizmaster.players.find('1')?.team()).toBe(teamB);

    quizmaster.startQuiz();
    hear('1', { type: 'choose-team', teamId: teamA.id });
    expect(quizmaster.players.find('1')?.team()).toBe(teamB);
  });

  it('lets latecomers choose a team during the quiz, and keeps the team of returning players', () => {
    quizmaster.players.teams.prepare();
    const [teamA, teamB] = quizmaster.players.teams.teams();
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('1', { type: 'choose-team', teamId: teamA.id });
    quizmaster.startQuiz();

    hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    expect(hear('2', { type: 'choose-team', teamId: teamB.id }).players[1].teamId).toBe(teamB.id);
    departures.next('2');
    expect(announce().players).toHaveLength(1);
    const returned = hear('2', { type: 'join', playerId: '2', name: 'Ben' });
    expect(returned.players[1].teamId).toBe(teamB.id);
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

  it('continues the quiz after the page was reloaded', async () => {
    await quizmaster.openRoom();
    quizmaster.answerSeconds.set(20);
    quizmaster.isStealingAllowed.set(false);
    quizmaster.players.teams.prepare();
    const [team] = quizmaster.players.teams.teams();
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    hear('1', { type: 'choose-team', teamId: team.id });
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    const song = quizmaster.quiz()?.song();
    const { roomKey } = latestNotes!;

    loadPage();
    announce();
    await quizmaster.openRoom();
    expect(quizmaster.isInterrupted()).toBe(true);
    expect(announce()).toMatchObject({ phase: 'cueing', players: [], answerSeconds: 20 });
    expect(quizmaster.isStealingAllowed()).toBe(false);
    expect(latestNotes?.roomKey).toEqual(roomKey);
    expect(quizmaster.quiz()?.song()).toEqual(song);

    const { players, currentPlayer } = hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    expect(players).toMatchObject([{ id: '1', name: 'Anna', teamId: team.id }]);
    expect(currentPlayer?.name).toBe('Anna');
    quizmaster.resumeQuiz();
    expect(quizmaster.isInterrupted()).toBe(false);
  });

  it('returns to the lobby after a reload if the quiz was over', async () => {
    await quizmaster.openRoom();
    hear('1', { type: 'join', playerId: '1', name: 'Anna' });
    quizmaster.rounds.set(1);
    quizmaster.startQuiz();
    hear('1', { type: 'choose-category', category: 'Rock' });
    quizmaster.quiz()?.startListening();
    quizmaster.quiz()?.reveal();
    expect(hear('1', { type: 'continue' }).phase).toBe('finished');

    loadPage();
    await quizmaster.openRoom();
    expect(announce().phase).toBe('lobby');
    expect(quizmaster.isInterrupted()).toBe(false);
    expect(quizmaster.rounds()).toBe(1);
    expect(quizmaster.songbook()?.title).toBe('Party');
    expect(quizmaster.players.missingPlayers()).toHaveLength(1);
  });
});
