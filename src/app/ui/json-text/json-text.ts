import { Component, computed, input } from '@angular/core';

/**
 * Finds the pieces of a text in the JSON format: names of entries (a text in quotes followed by a
 * colon), other texts in quotes, numbers, and everything in between.
 */
const pieceFormat =
  /(?<name>"(?:[^"\\]|\\.)*"(?=\s*:))|(?<text>"(?:[^"\\]|\\.)*")|(?<number>\d+)|[^"\d]+|"/g;

/**
 * Text in the JSON format, the format of songbook files. Names, texts and numbers have different
 * colors, which makes it easier to read. Line breaks and indentations are kept.
 */
@Component({
  selector: 'sp-json-text',
  templateUrl: './json-text.html',
  styleUrl: './json-text.scss',
})
export class JsonText {
  /**
   * The text to show. It does not have to be complete or correct, so single lines work as well.
   */
  readonly text = input.required<string>();

  /**
   * The pieces of the text together with the CSS class for their color.
   */
  protected readonly pieces = computed(() =>
    Array.from(this.text().matchAll(pieceFormat), ([content, name, text, number]) => ({
      content,
      color: name
        ? 'text-primary-hover'
        : text
          ? 'text-foreground'
          : number
            ? 'text-success'
            : 'text-muted',
    })),
  );
}
