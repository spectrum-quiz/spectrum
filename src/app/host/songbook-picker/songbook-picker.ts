import { Component, computed, model, signal } from '@angular/core';
import { Songbook } from '../../songbook/songbook';
import { SongbookError } from '../../songbook/songbook-error';
import { SongbookReader } from '../../songbook/songbook-reader';
import { Button } from '../../ui/button/button';
import { FileDrop } from '../../ui/file-drop/file-drop';
import { Notice } from '../../ui/notice/notice';
import { Tag } from '../../ui/tag/tag';

/**
 * Where the example songbook that comes with the app is stored, seen from the start page.
 */
const sampleAddress = 'songbooks/sample.json';

/**
 * Lets the host select the songs for the game: either their own songbook file or the example that
 * comes with the app. If a file contains mistakes, it explains how to fix them.
 */
@Component({
  selector: 'app-songbook-picker',
  imports: [Button, FileDrop, Notice, Tag],
  templateUrl: './songbook-picker.html',
  styleUrl: './songbook-picker.scss',
})
export class SongbookPicker {
  /**
   * The selected songbook, or `null` if none has been selected yet.
   */
  readonly songbook = model.required<Songbook | null>();

  /**
   * Everything that is wrong with the last file, one sentence per mistake. Empty if it was fine.
   */
  protected readonly problems = signal<readonly string[]>([]);

  /**
   * Total number of songs in all categories of the selected songbook.
   */
  protected readonly songCount = computed(
    () => this.songbook()?.categories.reduce((sum, { songs }) => sum + songs.length, 0) ?? 0,
  );

  /**
   * Address from which the example can be downloaded, to be used as a starting point for own
   * songbooks.
   */
  protected readonly sampleAddress = sampleAddress;

  /**
   * Checks a file and selects it if it contains no mistakes.
   *
   * @param file The songbook file of the host.
   */
  protected async open(file: File): Promise<void> {
    this.read(await file.text());
  }

  /**
   * Selects the example songbook that comes with the app.
   */
  protected async openSample(): Promise<void> {
    try {
      const response = await fetch(sampleAddress);
      this.read(await response.text());
    } catch {
      this.problems.set(['The sample could not be loaded. Check your internet connection.']);
    }
  }

  /**
   * Removes the selected songbook, so that another one can be selected.
   */
  protected clear(): void {
    this.songbook.set(null);
  }

  /**
   * Turns the text of a songbook file into a songbook and selects it. If this is not possible, the
   * reasons are displayed.
   *
   * @param text Complete content of the file.
   */
  private read(text: string): void {
    try {
      this.songbook.set(new SongbookReader().read(text));
      this.problems.set([]);
    } catch (error) {
      if (!(error instanceof SongbookError)) {
        throw error;
      }
      this.problems.set(error.problems);
    }
  }
}
