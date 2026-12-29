import { Component, ElementRef, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'sp-dialog',
  templateUrl: './dialog.html',
})
export class Dialog {
  readonly labelledBy = input.required<string>();
  readonly closed = output<Event>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open(): void {
    this.dialog().nativeElement.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }
}
