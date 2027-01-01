import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import type { DataConnection, Peer } from 'peerjs';
import { GameSnapshot } from './game-snapshot';
import { lostContact, peerFactory } from './peer-factory';
import { PlayerMessage } from './player-message';
import { Refusal } from './refusal';
import { toRoomAddress } from './room-code';

/**
 * Milliseconds to wait for an answer from the room before a call is given up.
 */
const callTimeout = 15_000;

/**
 * Milliseconds to wait between two calls while trying to get back into the room.
 */
const redialDelay = 2000;

/**
 * Name PeerJS gives to the problem that nobody can be reached under the called address.
 */
const nobodyThere = 'peer-unavailable';

/**
 * Tells the player that somebody else in the room already uses their name.
 */
const nameTakenProblem =
  'Somebody with this name is already playing. If it is you, leave the game on your other phone ' +
  'and try again in a few seconds. Otherwise, choose another name.';

/**
 * Where the player is in relation to the room:
 *
 * - `outside`: not in a room and not trying to enter one.
 * - `entering`: calling the room for the first time.
 * - `inside`: connected. Messages reach the host screen.
 * - `returning`: the connection was lost and the phone keeps calling until it is back inside.
 */
export type VisitStatus = 'outside' | 'entering' | 'inside' | 'returning';

/**
 * What a player shows at the door to be let into a room.
 */
export interface Ticket {
  /**
   * Code of the room, in capital letters.
   */
  readonly roomCode: string;

  /**
   * Unique text that identifies the player.
   */
  readonly playerId: string;

  /**
   * Name of the player.
   */
  readonly name: string;
}

/**
 * A player's stay in a room, from knocking on the door until leaving. This class is used on the
 * phones.
 *
 * Phones lose their connection all the time, for example when the screen is locked. The visit
 * therefore returns to the room on its own until the player leaves on purpose.
 */
@Injectable()
export class RoomVisit {
  /**
   * Creates the "telephone" used to call the room.
   */
  private readonly createPeer = inject(peerFactory);

  /**
   * The web page. It knows whether the player is currently looking at it.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * The ticket of the current visit, or `null` while the player is outside.
   */
  private ticket: Ticket | null = null;

  /**
   * The telephone of the current call, or `null` if there is no call.
   */
  private peer: Peer | null = null;

  /**
   * The phone line to the host screen, or `null` if there is no call.
   */
  private line: DataConnection | null = null;

  /**
   * Identifies the running timer that gives up a call or starts the next one.
   */
  private timer: ReturnType<typeof setTimeout> | undefined;

  /**
   * The status as a changeable value. Only the visit itself may change it.
   */
  private readonly currentStatus = signal<VisitStatus>('outside');

  /**
   * The reason why entering failed as a changeable value. Only the visit itself may change it.
   */
  private readonly currentProblem = signal('');

  /**
   * The latest state of the game as a changeable value. Only the visit itself may change it.
   */
  private readonly latestSnapshot = signal<GameSnapshot | null>(null);

  /**
   * Where the player is in relation to the room.
   */
  readonly status = this.currentStatus.asReadonly();

  /**
   * One sentence that explains why the room could not be entered. Empty if there was no problem.
   */
  readonly problem = this.currentProblem.asReadonly();

  /**
   * The latest state of the game sent by the host screen, or `null` if nothing has been received
   * yet.
   */
  readonly snapshot = this.latestSnapshot.asReadonly();

  /**
   * Starts watching whether the player looks at the page and cleans up when the screen disappears.
   *
   * If the player closes the whole page, the phone hangs up as its last action. Otherwise, it would
   * take the host screen several seconds to notice, and the player could not come back with their
   * name in the meantime.
   */
  constructor() {
    const window = this.document.defaultView!;
    const callAgain = () => this.callAgainAfterBreak();
    const hangUp = () => this.hangUp();
    this.document.addEventListener('visibilitychange', callAgain);
    window.addEventListener('pagehide', hangUp);
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('visibilitychange', callAgain);
      window.removeEventListener('pagehide', hangUp);
      this.leave();
    });
  }

  /**
   * Tries to enter a room. Watch {@link status} and {@link problem} to learn how it went.
   *
   * @param ticket Tells which room to enter and who is coming.
   */
  enter(ticket: Ticket): void {
    this.ticket = ticket;
    this.currentProblem.set('');
    this.currentStatus.set('entering');
    this.call(ticket);
  }

  /**
   * Leaves the room for good.
   */
  leave(): void {
    this.hangUp();
    this.ticket = null;
    this.latestSnapshot.set(null);
    this.currentStatus.set('outside');
  }

  /**
   * Says something to the host screen. While there is no connection the message is lost on purpose:
   * a buzzer press that arrives several seconds late would only cause confusion.
   *
   * @param message What to say.
   */
  say(message: PlayerMessage): void {
    if (this.line?.open) {
      this.line.send(message);
    }
  }

  /**
   * Calls the room and introduces the player as soon as somebody picks up.
   *
   * @param ticket Tells which room to call and who is calling.
   */
  private call(ticket: Ticket): void {
    this.hangUp();
    const peer = this.createPeer();
    this.peer = peer;
    this.timer = setTimeout(() => this.handleLostCall(peer), callTimeout);

    peer.on('open', () => {
      const line = peer.connect(toRoomAddress(ticket.roomCode), {
        reliable: true,
        serialization: 'json',
      });
      this.line = line;
      line.on('open', () =>
        this.say({ type: 'join', playerId: ticket.playerId, name: ticket.name }),
      );
      line.on('data', (answer) => this.receive(answer as GameSnapshot | Refusal));
      line.on('iceStateChanged', (state) => {
        if (state === lostContact && line.open) {
          this.handleLostCall(peer);
        }
      });
      line.on('error', () => this.handleLostCall(peer));
      line.on('close', () => this.handleLostCall(peer));
    });
    peer.on('error', (error) => {
      // Once the line to the host screen is open, the PeerJS service is no longer needed and may
      // fail.
      if (!this.line?.open) {
        this.handleLostCall(peer, error.type);
      }
    });
  }

  /**
   * Takes in the latest state of the game. The first one also proves that the player has been let
   * in. If the player was turned away instead, the visit is over.
   *
   * @param answer What the host screen has sent.
   */
  private receive(answer: GameSnapshot | Refusal): void {
    if ('refusal' in answer) {
      this.leave();
      this.currentProblem.set(nameTakenProblem);
      return;
    }

    clearTimeout(this.timer);
    this.latestSnapshot.set(answer);
    this.currentStatus.set('inside');
  }

  /**
   * Reacts to a call that could not be made or was interrupted. A player who has been inside before
   * is brought back automatically. A player who is just entering gets an explanation instead.
   *
   * @param peer The telephone the call was made with. Calls that were already given up are ignored.
   * @param reason Name PeerJS gives to the kind of problem, if it is known.
   */
  private handleLostCall(peer: Peer, reason?: string): void {
    if (this.peer !== peer) {
      return;
    }

    const problem = this.explainFailure(reason);
    this.hangUp();
    if (this.status() === 'entering') {
      this.currentProblem.set(problem);
      this.currentStatus.set('outside');
    } else {
      this.currentStatus.set('returning');
      this.timer = setTimeout(() => this.ticket && this.call(this.ticket), redialDelay);
    }
  }

  /**
   * Finds the right words for a player whose call has failed. Has to be asked before hanging up,
   * because it depends on how far the call got.
   *
   * @param reason Name PeerJS gives to the kind of problem, if it is known.
   * @returns One or two sentences that say what is wrong and what the player can do.
   */
  private explainFailure(reason?: string): string {
    if (reason === nobodyThere) {
      return (
        'There is no room with this code. Check the code, and make sure that the host screen is ' +
        'on and shows the game.'
      );
    }
    if (this.line && !reason) {
      // PeerJS knows the room and did not complain. Usually, the way between the devices is blocked.
      // If the host screen is a phone or a tablet, it may also be locked.
      return (
        'This phone cannot connect to the host screen. Make sure that the host screen is on and ' +
        'shows the game. Then connect both to the same Wi-Fi, but not to the hotspot of a phone.'
      );
    }
    return 'The room could not be reached. Check your internet connection and try again.';
  }

  /**
   * Calls the room again when the player comes back to the page. While a phone is locked or shows
   * another app, its connection often dies without any notice, so it is safer not to trust the old
   * one.
   */
  private callAgainAfterBreak(): void {
    const wasInside = this.status() === 'inside' || this.status() === 'returning';
    if (this.document.visibilityState !== 'visible' || !wasInside || !this.ticket) {
      return;
    }

    this.currentStatus.set('returning');
    this.call(this.ticket);
  }

  /**
   * Ends the current call, if there is one, and cancels the running timer.
   */
  private hangUp(): void {
    clearTimeout(this.timer);
    const peer = this.peer;
    this.peer = null;
    this.line = null;
    peer?.destroy();
  }
}
