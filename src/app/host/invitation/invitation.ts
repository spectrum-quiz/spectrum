import { Component, computed, inject } from '@angular/core';
import { Room } from '../../room/room';
import { QrCode } from '../../ui/qr-code/qr-code';

/**
 * Everything a person needs to join with their phone: a QR code to scan, and the address and the
 * room code for those who prefer to type.
 */
@Component({
  selector: 'app-invitation',
  imports: [QrCode],
  templateUrl: './invitation.html',
  styleUrl: './invitation.scss',
})
export class Invitation {
  /**
   * The room the players are invited to. It knows the room code.
   */
  protected readonly room = inject(Room);

  /**
   * Address of this app without the technical details, short enough to be typed on a phone.
   */
  protected readonly appAddress = location.host + location.pathname.replace(/\/$/, '');

  /**
   * Complete address of the join page with the room code already filled in. It is hidden in the QR
   * code.
   */
  protected readonly joinAddress = computed(
    () => new URL(`#/join?room=${this.room.code()}`, document.baseURI).href,
  );
}
