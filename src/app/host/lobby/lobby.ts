import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, output } from '@angular/core';
import { ConnectionWarning } from '../../room/connection-warning/connection-warning';
import { Button } from '../../ui/button/button';
import { Panel } from '../../ui/panel/panel';
import { Slider } from '../../ui/slider/slider';
import { Switch } from '../../ui/switch/switch';
import { Tag } from '../../ui/tag/tag';
import { Invitation } from '../invitation/invitation';
import { LeaderPicker } from '../leader-picker/leader-picker';
import { Quizmaster } from '../quizmaster';
import { RoomDoor } from '../room-door/room-door';
import { SongbookPicker } from '../songbook-picker/songbook-picker';

/**
 * The waiting area on the host screen before the game starts. It tells the players how to join,
 * shows who is already there and lets the host select the songs.
 */
@Component({
  selector: 'app-lobby',
  imports: [
    Button,
    ConnectionWarning,
    Invitation,
    LeaderPicker,
    NgTemplateOutlet,
    Panel,
    RoomDoor,
    Slider,
    SongbookPicker,
    Switch,
    Tag,
  ],
  templateUrl: './lobby.html',
  styleUrl: './lobby.scss',
})
export class Lobby {
  /**
   * Reports that the host wants to create teams or to change them.
   */
  readonly teamsRequested = output<void>();

  /**
   * Knows the players and the selected songs, and starts the game.
   */
  protected readonly quizmaster = inject(Quizmaster);
}
