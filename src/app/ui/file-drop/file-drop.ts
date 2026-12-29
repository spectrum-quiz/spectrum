import { Component, input, output, signal } from '@angular/core';

/**
 * An area onto which people can drag a file from their computer. A click on it opens the usual
 * window for picking a file instead. The explanation inside the area is whatever is written between
 * the tags.
 */
@Component({
  selector: 'sp-file-drop',
  templateUrl: './file-drop.html',
  styleUrl: './file-drop.scss',
})
export class FileDrop {
  /**
   * Kinds of files the picking window offers, for example ".json". All kinds if left out.
   */
  readonly accept = input('');

  /**
   * Hands over the file somebody has picked or dropped.
   */
  readonly fileChosen = output<File>();

  /**
   * Whether somebody is currently holding a file above the area. It lights up in this case.
   */
  protected readonly isTargeted = signal(false);

  /**
   * Accepts a file that was dropped onto the area.
   *
   * @param drop The drop as reported by the browser.
   */
  protected handleDrop(drop: DragEvent): void {
    // Without this, the browser would leave the app and open the file instead.
    drop.preventDefault();
    this.isTargeted.set(false);
    this.handOver(drop.dataTransfer?.files);
  }

  /**
   * Shows that the file can be dropped here.
   *
   * @param drag The movement as reported by the browser.
   */
  protected handleDragOver(drag: DragEvent): void {
    // Without this, the browser would not allow dropping anything here.
    drag.preventDefault();
    this.isTargeted.set(true);
  }

  /**
   * Accepts a file that was picked in the window.
   *
   * @param control The browser's own element for picking files.
   */
  protected handlePick(control: HTMLInputElement): void {
    this.handOver(control.files);
    // Forget the file, so that picking the same one again after correcting it is noticed.
    control.value = '';
  }

  /**
   * Hands over the first of the given files. Further ones are ignored.
   *
   * @param files The files, if there are any.
   */
  private handOver(files: FileList | null | undefined): void {
    const file = files?.[0];
    if (file) {
      this.fileChosen.emit(file);
    }
  }
}
