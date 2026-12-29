import { Component, computed, inject } from '@angular/core';
import { ConnectionWarning } from '../../room/connection-warning/connection-warning';
import { Room } from '../../room/room';
import { Button } from '../../ui/button/button';
import { Notice } from '../../ui/notice/notice';
import { Panel } from '../../ui/panel/panel';
import { QrCode } from '../../ui/qr-code/qr-code';
import { Slider } from '../../ui/slider/slider';
import { Tag } from '../../ui/tag/tag';
import { Quizmaster } from '../quizmaster';
import { SongbookPicker } from '../songbook-picker/songbook-picker';

/**
 * The waiting area on the TV before the game starts. It tells the players how to join, shows who is
 * already there and lets the host select the songs.
 */
@Component({
  selector: 'app-lobby',
  imports: [Button, ConnectionWarning, Notice, Panel, QrCode, Slider, SongbookPicker, Tag],
  templateUrl: './lobby.html',
  styleUrl: './lobby.scss',
})
export class Lobby {
  /**
   * Knows the players and the selected songs, and starts the game.
   */
  protected readonly quizmaster = inject(Quizmaster);

  /**
   * The room the players enter. It knows the room code.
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

  /**
   * Explains what the selected number of songs per category means for the game.
   */
  protected readonly songsPerCategoryHint = computed(() => {
    const songs = this.quizmaster.songsPerCategory();
    return songs === 1
      ? 'The next player chooses a category after every song.'
      : `The next player chooses a category after ${songs} songs, or earlier if the category runs out.`;
  });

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
