import { TestBed } from '@angular/core/testing';
import { GameSnapshot } from './game-snapshot';
import { peerFactory } from './peer-factory';
import { ReceivedMessage, Room } from './room';
import { RoomVisit } from './room-visit';
import { FakeLine, FakePeer, FakePeerNetwork } from './testing/fake-peer-network';

/**
 * Waits long enough for all pretended network events that are already on their way.
 */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(1);
}

describe('Room and RoomVisit', () => {
  const lobby: GameSnapshot = {
    phase: 'lobby',
    teams: [],
    players: [],
    leader: null,
    currentPlayer: null,
    answers: [],
    possibleThieves: [],
    secondsLeft: 0,
    answerSeconds: 0,
    categories: [],
    nextStep: 'category',
    revealedSong: null,
  };
  let network: FakePeerNetwork;
  let room: Room;
  let visit: RoomVisit;
  let messages: ReceivedMessage[];
  let departures: string[];

  beforeEach(async () => {
    vi.useFakeTimers();
    network = new FakePeerNetwork();
    TestBed.configureTestingModule({
      providers: [Room, RoomVisit, { provide: peerFactory, useValue: network.createPeer }],
    });
    room = TestBed.inject(Room);
    visit = TestBed.inject(RoomVisit);
    messages = [];
    departures = [];
    room.messages.subscribe((message) => messages.push(message));
    room.departures.subscribe((playerId) => departures.push(playerId));
    room.open();
    room.announce(lobby);
    await settle();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /**
   * Sends Anna into the room and waits until she has arrived.
   */
  async function enter(): Promise<void> {
    visit.enter({ roomCode: room.code(), playerId: 'anna', name: 'Anna' });
    await settle();
  }

  it('opens under a code of four letters', () => {
    expect(room.status()).toBe('open');
    expect(room.code()).toMatch(/^[A-Z]{4}$/);
  });

  it('lets a player in and shows the current announcement', async () => {
    await enter();
    expect(visit.status()).toBe('inside');
    expect(visit.snapshot()).toEqual(lobby);
    expect(messages).toEqual([
      { playerId: 'anna', message: { type: 'join', playerId: 'anna', name: 'Anna' } },
    ]);
  });

  it('delivers messages and announcements', async () => {
    await enter();
    visit.say({ type: 'buzz' });
    room.announce({ ...lobby, phase: 'listening' });
    expect(messages.at(-1)).toEqual({ playerId: 'anna', message: { type: 'buzz' } });
    expect(visit.snapshot()?.phase).toBe('listening');
  });

  it('ignores nonsense and strangers who did not introduce themselves', async () => {
    await enter();
    const stranger = network.createPeer().connect(network.peers[0].address);
    await settle();
    stranger.send({ type: 'buzz' });
    stranger.send('nonsense');
    stranger.send({ type: 'join', playerId: 'x', name: '   ' });
    expect(messages).toHaveLength(1);
  });

  it('explains that a room does not exist', async () => {
    visit.enter({ roomCode: 'NONE', playerId: 'anna', name: 'Anna' });
    await settle();
    expect(visit.status()).toBe('outside');
    expect(visit.problem()).toContain('no room with this code');
  });

  it('gives up at once when the browser cannot connect', async () => {
    visit.enter({ roomCode: room.code(), playerId: 'anna', name: 'Anna' });
    await Promise.resolve();
    network.peers[1].lines[0].emit('error', { type: 'negotiation-failed' });
    expect(visit.status()).toBe('outside');
    expect(visit.problem()).toContain('same Wi-Fi');
  });

  it('explains that there is no way between the phone and the host screen', async () => {
    vi.spyOn(network, 'find').mockReturnValue(new FakePeer(network, 'unreachable'));
    vi.spyOn(FakeLine.prototype, 'emit').mockImplementation(() => undefined);
    await enter();
    await vi.advanceTimersByTimeAsync(15_000);
    expect(visit.status()).toBe('outside');
    expect(visit.problem()).toContain('same Wi-Fi');
  });

  it('is patient while the browser is still looking for a way to the host screen', async () => {
    visit.enter({ roomCode: room.code(), playerId: 'anna', name: 'Anna' });
    await Promise.resolve();
    network.peers[1].lines[0].emit('iceStateChanged', 'disconnected');
    await settle();
    expect(visit.status()).toBe('inside');
  });

  it('gives up when nobody answers', async () => {
    const silentPeer = { on: vi.fn(), destroy: vi.fn() };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [RoomVisit, { provide: peerFactory, useValue: () => silentPeer }],
    });
    visit = TestBed.inject(RoomVisit);
    visit.enter({ roomCode: 'KQTB', playerId: 'anna', name: 'Anna' });
    await vi.advanceTimersByTimeAsync(15_000);
    expect(visit.status()).toBe('outside');
    expect(visit.problem()).toContain('could not be reached');
  });

  it('explains why a player is not let in', async () => {
    room.doorkeeper = ({ name }) => name !== 'Anna';
    await enter();
    expect(visit.status()).toBe('outside');
    expect(visit.problem()).toContain('Somebody with this name is already playing');
    expect(messages).toEqual([]);

    visit.enter({ roomCode: room.code(), playerId: 'anna', name: 'Annabel' });
    await settle();
    expect(visit.status()).toBe('inside');
    expect(visit.problem()).toBe('');
  });

  it('stops calling if somebody else has taken over the name in the meantime', async () => {
    await enter();
    room.doorkeeper = () => false;
    network.peers[0].lines[0].close();
    expect(visit.status()).toBe('returning');
    await vi.advanceTimersByTimeAsync(2001);
    expect(visit.status()).toBe('outside');
    const callCount = network.peers.length;
    await vi.advanceTimersByTimeAsync(20_000);
    expect(network.peers).toHaveLength(callCount);
  });

  it('returns to the room on its own after the connection was lost', async () => {
    await enter();
    network.peers[0].lines[0].close();
    expect(visit.status()).toBe('returning');
    expect(departures).toEqual(['anna']);

    await vi.advanceTimersByTimeAsync(2001);
    expect(visit.status()).toBe('inside');
    expect(messages.filter(({ message }) => message.type === 'join')).toHaveLength(2);
  });

  it('calls again as soon as the host screen stops responding', async () => {
    await enter();
    network.peers[1].lines[0].emit('iceStateChanged', 'disconnected');
    expect(visit.status()).toBe('returning');
    await vi.advanceTimersByTimeAsync(2001);
    expect(visit.status()).toBe('inside');
  });

  it('notices when a phone stops responding', async () => {
    await enter();
    network.peers[0].lines[0].emit('iceStateChanged', 'disconnected');
    expect(departures).toEqual(['anna']);
  });

  it('calls again after the phone was asleep without the player leaving the room', async () => {
    await enter();
    // The dying connection of a sleeping phone is not noticed by anybody.
    network.peers[1].destroy = () => undefined;
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();
    expect(visit.status()).toBe('inside');
    expect(departures).toEqual([]);

    visit.say({ type: 'buzz' });
    expect(messages.at(-1)?.message.type).toBe('buzz');
  });

  it('notices at once when a player closes the page, and lets them return', async () => {
    await enter();
    window.dispatchEvent(new Event('pagehide'));
    expect(departures).toEqual(['anna']);

    // Some browsers keep a closed page in memory and show it again when the player goes back.
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();
    expect(visit.status()).toBe('inside');
  });

  it('notices when a player leaves', async () => {
    await enter();
    visit.leave();
    expect(departures).toEqual(['anna']);
    expect(visit.status()).toBe('outside');
  });

  it('tries another code if the first one is taken', async () => {
    const taken = room.code();
    network.nextFailure = 'unavailable-id';
    room.open();
    await settle();
    await settle();
    expect(room.status()).toBe('open');
    expect(room.code()).not.toBe(taken);
  });

  it('can be opened again with the same key, so that the players return', async () => {
    await enter();
    const key = room.key()!;
    network.peers[0].destroy();
    expect(visit.status()).toBe('returning');

    const reloadedRoom = TestBed.runInInjectionContext(() => new Room());
    expect(reloadedRoom.key()).toBeNull();
    reloadedRoom.open(key);
    reloadedRoom.announce(lobby);
    await vi.advanceTimersByTimeAsync(2001);
    expect(reloadedRoom.code()).toBe(key.code);
    expect(visit.status()).toBe('inside');
  });

  it('keeps its code if opening the room has to be tried again', async () => {
    const code = room.code();
    network.nextFailure = 'network';
    room.open();
    await settle();
    room.open();
    await settle();
    expect(room.status()).toBe('open');
    expect(room.code()).toBe(code);
  });

  it('reports that it could not be opened', async () => {
    network.nextFailure = 'network';
    room.open();
    await settle();
    expect(room.status()).toBe('failed');
  });

  it('gets back in touch with the PeerJS service', async () => {
    const [peer] = network.peers;
    peer.disconnected = true;
    peer.emit('disconnected');
    await vi.advanceTimersByTimeAsync(3000);
    expect(peer.reconnects).toBe(1);
  });

  it('can be found again after the host screen was asleep, and nobody has to leave', async () => {
    await enter();
    // In this test, Anna's phone shows the same page as the host screen and therefore also believes
    // that it was asleep. It calls again, but must not hang up before.
    network.peers[1].destroy = () => undefined;
    network.peers[0].isRegistered = false;
    const lateVisit = TestBed.runInInjectionContext(() => new RoomVisit());
    lateVisit.enter({ roomCode: room.code(), playerId: 'ben', name: 'Ben' });
    await settle();
    expect(lateVisit.problem()).toContain('no room with this code');

    document.dispatchEvent(new Event('visibilitychange'));
    lateVisit.enter({ roomCode: room.code(), playerId: 'ben', name: 'Ben' });
    await settle();
    expect(lateVisit.status()).toBe('inside');
    expect(departures).toEqual([]);

    // The repeated registration must not be mistaken for a lost one a moment later.
    await vi.advanceTimersByTimeAsync(3000);
    expect(network.peers[0].reconnects).toBe(1);
    lateVisit.leave();
  });
});
