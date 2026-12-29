import { Component, ElementRef, input, output, viewChild } from '@angular/core';

/**
 * A window that opens on top of the page and has to be closed before the page can be used again.
 * Its content is whatever is written between the tags.
 */
@Component({
  selector: 'sp-dialog',
  templateUrl: './dialog.html',
})
export class Dialog {
  /**
   * The `id` of the element that contains the title of the dialog. Screen readers read it aloud.
   */
  readonly labelledBy = input.required<string>();

  /**
   * Reports that the dialog was closed, no matter how.
   */
  readonly closed = output<Event>();

  /**
   * The browser's own dialog element, which does the actual work.
   */
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  /**
   * Shows the dialog.
   */
  open(): void {
    this.dialog().nativeElement.showModal();
  }

  /**
   * Hides the dialog.
   */
  close(): void {
    this.dialog().nativeElement.close();
  }
}
