import { Component, inject } from '@angular/core';
import { Room } from '../../room/room';
import { Button } from '../../ui/button/button';
import { Notice } from '../../ui/notice/notice';

/**
 * The door to the room. Whatever is written between the tags is only visible while the room is
 * open. Otherwise, the door explains why nobody can come in and offers to try again.
 */
@Component({
  selector: 'app-room-door',
  imports: [Button, Notice],
  templateUrl: './room-door.html',
})
export class RoomDoor {
  /**
   * The room behind the door.
   */
  protected readonly room = inject(Room);
}
