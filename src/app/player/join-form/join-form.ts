import { Component, booleanAttribute, computed, input, linkedSignal, output } from '@angular/core';
import { maximumNameLength } from '../../room/player-message';
import { roomCodeLength, tidyRoomCode } from '../../room/room-code';
import { Button } from '../../ui/button/button';
import { Field } from '../../ui/field/field';
import { Notice } from '../../ui/notice/notice';

/**
 * What a player has filled in.
 */
export interface JoinRequest {
  /**
   * Code of the room the player wants to enter, in capital letters.
   */
  readonly roomCode: string;

  /**
   * Name of the player without surrounding spaces.
   */
  readonly name: string;
}

/**
 * The form in which players enter the room code and their name.
 */
@Component({
  selector: 'app-join-form',
  imports: [Button, Field, Notice],
  templateUrl: './join-form.html',
  styleUrl: './join-form.scss',
})
export class JoinForm {
  /**
   * Room code that is already filled in when the form appears, for example from a QR code.
   */
  readonly initialRoomCode = input('');

  /**
   * Name that is already filled in when the form appears.
   */
  readonly initialName = input('');

  /**
   * Whether the app is currently trying to enter the room. The form cannot be sent again meanwhile.
   */
  readonly busy = input(false, { transform: booleanAttribute });

  /**
   * One sentence that explains why the last attempt failed. Empty if there was no problem.
   */
  readonly problem = input('');

  /**
   * Hands over what the player has filled in.
   */
  readonly submitted = output<JoinRequest>();

  /**
   * The current text in the box for the room code.
   */
  protected readonly roomCode = linkedSignal(() => this.initialRoomCode());

  /**
   * The current text in the box for the name.
   */
  protected readonly name = linkedSignal(() => this.initialName());

  /**
   * Whether both boxes are filled in properly.
   */
  protected readonly isComplete = computed(
    () => tidyRoomCode(this.roomCode()).length === roomCodeLength && this.name().trim() !== '',
  );

  /**
   * Number of letters in a room code. The box does not accept more.
   */
  protected readonly roomCodeLength = roomCodeLength;

  /**
   * Longest allowed name. The box does not accept more characters.
   */
  protected readonly maximumNameLength = maximumNameLength;

  /**
   * Sends the form if it is complete.
   *
   * @param submission The attempt to send the form as reported by the browser.
   */
  protected submit(submission: Event): void {
    // Without this, the browser would reload the page.
    submission.preventDefault();
    if (!this.isComplete() || this.busy()) {
      return;
    }
    this.submitted.emit({ roomCode: tidyRoomCode(this.roomCode()), name: this.name().trim() });
  }
}
