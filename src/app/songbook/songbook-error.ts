/**
 * Reports that a songbook file cannot be used.
 *
 * It lists everything that is wrong with the file at once, so the author can fix all mistakes in
 * one go instead of discovering them one after the other.
 */
export class SongbookError extends Error {
  /**
   * @param problems One plain sentence per mistake, written for the person who created the file.
   */
  constructor(readonly problems: readonly string[]) {
    super(problems.join('\n'));
    this.name = 'SongbookError';
  }
}
