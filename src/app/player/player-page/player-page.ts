import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConnectionWarning } from '../../room/connection-warning/connection-warning';
import { OnlineCount } from '../../room/online-count/online-count';
import { BuzzMessage, PlayerMessage, StealMessage } from '../../room/player-message';
import { tidyRoomCode } from '../../room/room-code';
import { RoomVisit } from '../../room/room-visit';
import { ScreenLight } from '../../room/screen-light';
import { Button } from '../../ui/button/button';
import { Logo } from '../../ui/logo/logo';
import { Handset } from '../handset/handset';
import { JoinForm, JoinRequest } from '../join-form/join-form';
import { NameTag } from '../name-tag';

/**
 * Milliseconds the phone vibrates after the buzzer was pressed.
 */
const buzzVibration = 80;

/**
 * The page that players open on their phones. It shows the form for joining and, once the player is
 * in the room, the handset with the buzzer.
 */
@Component({
  selector: 'app-player-page',
  imports: [Button, ConnectionWarning, Handset, JoinForm, Logo, OnlineCount, RouterLink],
  providers: [RoomVisit, ScreenLight],
  templateUrl: './player-page.html',
  styleUrl: './player-page.scss',
})
export class PlayerPage {
  /**
   * Room code from the address of the page. In `#/join?room=KQTB` it is the part `KQTB`. Empty if
   * the address does not contain one.
   */
  readonly room = input('', { transform: (code?: string) => tidyRoomCode(code ?? '') });

  /**
   * The player's stay in the room.
   */
  protected readonly visit = inject(RoomVisit);

  /**
   * Knows who the player is.
   */
  protected readonly nameTag = inject(NameTag);

  /**
   * Prevents the phone from switching off its screen during the game.
   */
  private readonly screenLight = inject(ScreenLight);

  /**
   * Changes the address of the page.
   */
  private readonly router = inject(Router);

  /**
   * Whether the connection was lost and the phone is trying to get back into the room.
   */
  protected readonly isReturning = computed(() => this.visit.status() === 'returning');

  /**
   * Tries to enter the room. The code is also written into the address of the page, so that it is
   * still filled in after the page was reloaded.
   *
   * @param request What the player has filled in.
   */
  protected async join({ roomCode, name }: JoinRequest): Promise<void> {
    this.nameTag.writeName(name);
    this.screenLight.keepOn();
    this.visit.enter({ roomCode, playerId: await this.nameTag.confirmId(), name });
    void this.router.navigate([], { queryParams: { room: roomCode }, replaceUrl: true });
  }

  /**
   * Leaves the room and returns to the form.
   */
  protected leave(): void {
    this.screenLight.allowOff();
    this.visit.leave();
  }

  /**
   * Tells the host screen that the buzzer was pressed. A short vibration confirms it to the player.
   *
   * @param message Which one of the two buzzers it was.
   */
  protected hitBuzzer(message: BuzzMessage | StealMessage): void {
    this.visit.say(message);
    // Not every phone can vibrate, and iPhones do not allow it for websites.
    navigator.vibrate?.(buzzVibration);
  }

  /**
   * Passes something the player did on to the host screen.
   *
   * @param message What the player did.
   */
  protected say(message: PlayerMessage): void {
    this.visit.say(message);
  }
}
