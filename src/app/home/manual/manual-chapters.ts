/**
 * A chapter of the manual that explains how to play.
 */
export interface ManualChapter {
  /**
   * Last part of the address that leads directly to the chapter, for example `points` in
   * `/#/how-to-play#points`.
   */
  readonly id: string;

  /**
   * The heading of the chapter.
   */
  readonly title: string;
}

/**
 * All chapters of the manual in the order in which they appear on the page. Each `id` has to belong
 * to a section in `manual.html`.
 */
export const manualChapters: readonly ManualChapter[] = [
  { id: 'start', title: 'Get started' },
  { id: 'round', title: 'How a round works' },
  { id: 'steal', title: 'Steal the answer' },
  { id: 'points', title: 'Points' },
  { id: 'leader', title: 'Game leader' },
  { id: 'teams', title: 'Teams' },
  { id: 'help', title: 'Tips and help' },
];
