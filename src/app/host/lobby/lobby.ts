import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, output } from '@angular/core';
import { ConnectionWarning } from '../../room/connection-warning/connection-warning';
import { Room } from '../../room/room';
import { Button } from '../../ui/button/button';
import { Notice } from '../../ui/notice/notice';
import { Panel } from '../../ui/panel/panel';
import { Slider } from '../../ui/slider/slider';
import { Tag } from '../../ui/tag/tag';
import { Invitation } from '../invitation/invitation';
import { Quizmaster } from '../quizmaster';
import { SongbookPicker } from '../songbook-picker/songbook-picker';

/**
 * The waiting area on the TV before the game starts. It tells the players how to join, shows who is
 * already there and lets the host select the songs.
 */
@Component({
  selector: 'app-lobby',
  imports: [
    Button,
    ConnectionWarning,
    Invitation,
    NgTemplateOutlet,
    Notice,
    Panel,
    Slider,
    SongbookPicker,
    Tag,
  ],
  templateUrl: './lobby.html',
  styleUrl: './lobby.scss',
})
export class Lobby {
  /**
   * Reports that the host wants to arrange the players in teams.
   */
  readonly teamsRequested = output<void>();

  /**
   * Knows the players and the selected songs, and starts the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * The room the players enter. It knows the room code.
   */
  protected readonly room = inject(Room);

  /**
   * Tells the host what is still missing before the game can start.
   */
  protected readonly hint = computed(() => {
    if (!this.quizmaster.songbook()) {
      return 'Select a songbook to continue.';
    }
    return this.quizmaster.isReady() ? 'Everybody here? Then go!' : 'Waiting for the first player.';
  });
}
