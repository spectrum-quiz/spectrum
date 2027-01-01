import { Component, OnInit, computed, inject, model, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { sortIntoCategories } from '../../songbook/category';
import { Songbook } from '../../songbook/songbook';
import { SongbookError } from '../../songbook/songbook-error';
import { SongbookReader } from '../../songbook/songbook-reader';
import { SongbookShelf } from '../../songbook/songbook-shelf';
import { Button } from '../../ui/button/button';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';
import { FileDrop } from '../../ui/file-drop/file-drop';
import { Notice } from '../../ui/notice/notice';

/**
 * Lets the host select the songs for the game: either one of the songbooks that come with the app
 * or their own songbook file. If a file contains mistakes, it explains how to fix them.
 *
 * The default songbook is selected right away, so that a game can start without any preparation.
 */
@Component({
  selector: 'app-songbook-picker',
  imports: [Button, ChoiceList, FileDrop, Notice, RouterLink],
  templateUrl: './songbook-picker.html',
  styleUrl: './songbook-picker.scss',
})
export class SongbookPicker implements OnInit {
  /**
   * The selected songbook, or `null` if none has been selected yet.
   */
  readonly songbook = model.required<Songbook | null>();

  /**
   * Holds the songbooks that come with the app.
   */
  protected readonly shelf = inject(SongbookShelf);

  /**
   * Everything that is wrong with the last file, one sentence per mistake. Empty if it was fine.
   */
  protected readonly problems = signal<readonly string[]>([]);

  /**
   * Whether a songbook from the shelf is being downloaded right now.
   */
  protected readonly isOpening = signal(false);

  /**
   * The names of all categories in the selected songbook.
   */
  protected readonly categoryNames = computed(() =>
    sortIntoCategories(this.songbook()?.songs ?? []).map(({ name }) => name),
  );

  /**
   * The songbooks on the shelf in the form in which they are displayed.
   */
  protected readonly shelfChoices: readonly Choice[] = this.shelf.songbooks.map(
    ({ address, title, description }) => ({
      id: address,
      label: title,
      detail: description,
      isAvailable: true,
    }),
  );

  /**
   * Selects the default songbook if there is no other one, for example from the last game.
   */
  ngOnInit(): void {
    if (!this.songbook()) {
      void this.takeFromShelf(this.shelf.defaultSongbook.address);
    }
  }

  /**
   * Selects a songbook that comes with the app. If another one has been selected before the
   * download is complete, that one stays.
   *
   * @param address The address of a songbook on the shelf.
   */
  protected async takeFromShelf(address: string): Promise<void> {
    this.isOpening.set(true);
    try {
      const songbook = await this.shelf.take(address);
      if (!this.songbook()) {
        this.select(songbook);
      }
    } catch {
      this.problems.set(['It could not be downloaded. Check your internet connection.']);
    }
    this.isOpening.set(false);
  }

  /**
   * Checks a file and selects it if it contains no mistakes. Otherwise, the mistakes are displayed.
   *
   * @param file The songbook file of the host.
   */
  protected async open(file: File): Promise<void> {
    try {
      this.select(new SongbookReader().read(await file.text()));
    } catch (error) {
      if (!(error instanceof SongbookError)) {
        throw error;
      }
      this.problems.set(error.problems);
    }
  }

  /**
   * Removes the selected songbook, so that another one can be selected.
   */
  protected clear(): void {
    this.songbook.set(null);
  }

  /**
   * Selects a songbook. Problems with an earlier one no longer matter then.
   *
   * @param songbook The songbook to play with.
   */
  private select(songbook: Songbook): void {
    this.songbook.set(songbook);
    this.problems.set([]);
  }
}
