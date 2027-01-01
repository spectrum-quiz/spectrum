import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { DataConnection, Peer } from 'peerjs';
import { Subject } from 'rxjs';
import { GameSnapshot } from './game-snapshot';
import { lostContact, peerFactory } from './peer-factory';
import { JoinMessage, PlayerMessage, readPlayerMessage } from './player-message';
import { Refusal } from './refusal';
import { toRoomAddress } from './room-code';
import { RoomKey, createRoomKey } from './room-key';

/**
 * Milliseconds to wait before trying to reach the PeerJS service again after the contact was lost.
 */
const reconnectDelay = 3000;

/**
 * Whether players can enter the room:
 *
 * - `opening`: the room is being registered on the internet, which usually takes less than a
 *   second.
 * - `open`: players can join with the room code.
 * - `failed`: the room could not be registered, usually because there is no internet connection.
 */
export type RoomStatus = 'opening' | 'open' | 'failed';

/**
 * A message together with the information who sent it.
 */
export interface ReceivedMessage {
  /**
   * Unique text that identifies the player who sent the message.
   */
  readonly playerId: string;

  /**
   * What the player said.
   */
  readonly message: PlayerMessage;
}

/**
 * Decides whether a player may come into the room.
 *
 * @param message The words with which the player has introduced themselves.
 * @returns `false` if somebody in the room already uses the same name.
 */
export type Doorkeeper = (message: JoinMessage) => boolean;

/**
 * The virtual room in which the host screen meets the phones of all players. This class is used on
 * the host screen.
 *
 * The room has a code that works like a key: whoever knows it can come in. People inside can send
 * messages to the host screen, and the host screen can put up an announcement that everybody in the
 * room sees.
 *
 * Technically, every phone is connected directly to the host screen. The free PeerJS service is
 * only needed for a moment to help both devices find each other.
 */
@Injectable()
export class Room {
  /**
   * Creates the "telephone" that phones call to enter the room.
   */
  private readonly createPeer = inject(peerFactory);

  /**
   * The web page. It knows whether the host is currently looking at it.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * The telephone of the room, or `null` before the room was opened.
   */
  private peer: Peer | null = null;

  /**
   * The open phone line to every player inside the room. The key is the id of the player.
   */
  private readonly lines = new Map<string, DataConnection>();

  /**
   * What everybody in the room currently sees. New arrivals get to see it immediately.
   */
  private announcement: GameSnapshot | null = null;

  /**
   * Where incoming messages are published for others to read.
   */
  private readonly inbox = new Subject<ReceivedMessage>();

  /**
   * Where the ids of players who left are published for others to read.
   */
  private readonly exit = new Subject<string>();

  /**
   * The key as a changeable value. Only the room itself may change it.
   */
  private readonly currentKey = signal<RoomKey | null>(null);

  /**
   * The room code as a changeable value. Only the room itself may change it.
   */
  private readonly currentCode = signal('');

  /**
   * The status as a changeable value. Only the room itself may change it.
   */
  private readonly currentStatus = signal<RoomStatus>('opening');

  /**
   * Opens the same room again after an interruption. It is `null` until the room was opened for the
   * first time.
   */
  readonly key = this.currentKey.asReadonly();

  /**
   * The code players type in to enter the room. Empty until the room is open.
   */
  readonly code = this.currentCode.asReadonly();

  /**
   * Whether players can enter the room.
   */
  readonly status = this.currentStatus.asReadonly();

  /**
   * Every message sent by a player, in the order of arrival.
   */
  readonly messages = this.inbox.asObservable();

  /**
   * The id of every player who leaves the room, whether on purpose or due to a lost connection.
   */
  readonly departures = this.exit.asObservable();

  /**
   * Is asked about every player who wants to come in. At first, everybody may.
   */
  doorkeeper: Doorkeeper = () => true;

  /**
   * Starts watching whether the host looks at the page, and makes sure the room is closed when the
   * screen it belongs to disappears.
   */
  constructor() {
    const registerAgain = () => this.registerAgainAfterBreak();
    this.document.addEventListener('visibilitychange', registerAgain);
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('visibilitychange', registerAgain);
      this.peer?.destroy();
    });
  }

  /**
   * Opens the room. Can be called again if opening the room failed.
   *
   * @param key Says which room to open. If it is left out, the previous key is used again. The very
   *   first time, this is a new, random one.
   */
  open(key: RoomKey = this.key() ?? createRoomKey()): void {
    const { code, secret } = key;
    const peer = this.createPeer(toRoomAddress(code), secret);
    this.currentKey.set(key);
    this.peer = peer;
    this.currentStatus.set('opening');

    peer.on('open', () => {
      this.currentCode.set(code);
      this.currentStatus.set('open');
    });
    peer.on('connection', (line) => this.answer(line));
    peer.on('disconnected', () => this.reconnectLater(peer));
    peer.on('error', (error) => this.handleOpeningError(error.type));
  }

  /**
   * Shows something to everybody in the room and to everybody who enters later.
   *
   * @param announcement The current state of the game.
   */
  announce(announcement: GameSnapshot): void {
    this.announcement = announcement;
    for (const line of this.lines.values()) {
      line.send(announcement);
    }
  }

  /**
   * Picks up a call from a phone and starts listening to it.
   *
   * @param line The phone line to the caller.
   */
  private answer(line: DataConnection): void {
    let playerId: string | undefined;

    line.on('data', (data) => {
      const message = readPlayerMessage(data);
      if (message?.type === 'join') {
        if (!this.doorkeeper(message)) {
          // The phone hangs up as soon as it has received this answer.
          line.send({ refusal: 'name-taken' } satisfies Refusal);
          return;
        }
        playerId = message.playerId;
        this.letIn(playerId, line);
      }
      if (message && playerId) {
        this.inbox.next({ playerId, message });
      }
    });
    line.on('iceStateChanged', (state) => {
      if (state === lostContact && line.open) {
        line.close();
      }
    });
    line.on('close', () => {
      if (playerId) {
        this.letOut(playerId, line);
      }
    });
  }

  /**
   * Lets a player into the room and shows them the current announcement. If the same player is
   * already inside, their phone had to call again, so the new line replaces the old one.
   *
   * @param playerId Unique text that identifies the player.
   * @param line The phone line to the player.
   */
  private letIn(playerId: string, line: DataConnection): void {
    const previousLine = this.lines.get(playerId);
    this.lines.set(playerId, line);
    if (previousLine !== line) {
      previousLine?.close();
    }
    if (this.announcement) {
      line.send(this.announcement);
    }
  }

  /**
   * Notes that a player has left the room. Nothing happens if the player has already called again
   * on another line, because then they are still inside.
   *
   * @param playerId Unique text that identifies the player.
   * @param line The phone line that was closed.
   */
  private letOut(playerId: string, line: DataConnection): void {
    if (this.lines.get(playerId) !== line) {
      return;
    }
    this.lines.delete(playerId);
    this.exit.next(playerId);
  }

  /**
   * Gets back in touch with the PeerJS service after a short break. Players inside the room do not
   * notice any of this, but new players cannot enter in the meantime.
   *
   * @param peer The telephone that lost contact.
   */
  private reconnectLater(peer: Peer): void {
    setTimeout(() => {
      if (peer.disconnected && !peer.destroyed) {
        peer.reconnect();
      }
    }, reconnectDelay);
  }

  /**
   * Registers the room with the PeerJS service once more when the host comes back to the page. If
   * the host screen is a phone that was locked or showed another app, the service may have
   * forgotten the room without any notice. New players would then be told that it does not exist.
   * Players inside the room do not notice any of this.
   */
  private registerAgainAfterBreak(): void {
    const peer = this.peer;
    if (this.document.visibilityState !== 'visible' || this.status() !== 'open' || !peer) {
      return;
    }

    // The telephone may still believe that it is in contact with the service, so it is not asked.
    peer.disconnect();
    peer.reconnect();
  }

  /**
   * Deals with a problem that occurred before the room was open. Later problems can be ignored
   * here, because the room then keeps trying to reconnect on its own.
   *
   * @param reason Name PeerJS gives to the kind of problem.
   */
  private handleOpeningError(reason: string): void {
    if (this.status() === 'open') {
      return;
    }

    this.peer?.destroy();
    if (reason === 'unavailable-id') {
      // Somebody else in the world is already using this code, so simply try another one.
      this.open(createRoomKey());
    } else {
      this.currentStatus.set('failed');
    }
  }
}
