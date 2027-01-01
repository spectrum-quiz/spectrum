import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { CategoryPicker } from '../../quiz/category-picker/category-picker';
import { CategorySummary } from '../../quiz/category-summary';
import { sortIntoCategories } from '../../songbook/category';
import { SongbookReader } from '../../songbook/songbook-reader';
import { Button } from '../../ui/button/button';
import { JsonText } from '../../ui/json-text/json-text';
import { Tag } from '../../ui/tag/tag';
import { ManualStep } from '../manual-step/manual-step';
import { PageHeader } from '../page-header/page-header';
import { exampleSongbook } from './example-songbook';
import { songEntries } from './song-entries';

/**
 * The page that shows how to make your own songbook. It is written for people who have never seen a
 * JSON file: they get a complete example that they only have to change.
 */
@Component({
  selector: 'app-songbook-guide',
  imports: [Button, CategoryPicker, JsonText, ManualStep, PageHeader, Tag],
  templateUrl: './songbook-guide.html',
  styleUrl: './songbook-guide.scss',
})
export class SongbookGuide {
  /**
   * The browser's clipboard. It is missing if the page was opened without encryption, which only
   * happens during development.
   */
  private readonly clipboard: Clipboard | undefined =
    inject(DOCUMENT).defaultView?.navigator.clipboard;

  /**
   * The complete text of the example file.
   */
  protected readonly example = exampleSongbook;

  /**
   * An address that contains the whole example file, so that it can be downloaded without a server.
   */
  protected readonly downloadAddress = `data:application/json;charset=utf-8,${encodeURIComponent(exampleSongbook)}`;

  /**
   * The categories the players can choose from if they play with the example.
   */
  protected readonly categories: readonly CategorySummary[] = sortIntoCategories(
    new SongbookReader().read(exampleSongbook).songs,
  ).map(({ name, section, songs }) => ({
    name,
    section,
    songsLeft: songs.length,
    isAvailable: true,
  }));

  /**
   * The lines that describe a song, with their explanations.
   */
  protected readonly entries = songEntries;

  /**
   * Whether the example can be copied in this browser.
   */
  protected readonly canCopy = this.clipboard !== undefined;

  /**
   * Whether the example has been copied.
   */
  protected readonly isCopied = signal(false);

  /**
   * The mistakes people make most often, each next to the correct version.
   */
  protected readonly mistakes = [
    {
      rule: 'A comma between two lines, but none after the last one',
      wrong: '{\n  "title": "Take On Me"\n  "artist": "a-ha",\n}',
      right: '{\n  "title": "Take On Me",\n  "artist": "a-ha"\n}',
    },
    {
      rule: 'Straight quotes around texts, and none around the year',
      wrong: '{\n  "title": “Take On Me”,\n  "year": "1985"\n}',
      right: '{\n  "title": "Take On Me",\n  "year": 1985\n}',
    },
  ];

  /**
   * Questions people may have while they write a songbook, with the answers.
   */
  protected readonly questions = [
    {
      question: 'How many songs do I need?',
      answer:
        'At least as many as you want to play, because no song is played twice in a game. Ten rounds with one song each need ten songs. With five or more songs per category, nobody can predict what comes next.',
    },
    {
      question: 'Which links work?',
      answer:
        'All links you can copy from YouTube or YouTube Music, including the short ones from the Share button.',
    },
    {
      question: 'Why is a song skipped?',
      answer:
        'Some videos may only be watched on YouTube itself or not in every country. Use another video of the same song.',
    },
    {
      question: 'The app does not accept my file?',
      answer:
        'It lists every mistake and says in which song it is. If it reports that the file is not valid JSON, look for a missing comma or quote first.',
    },
    {
      question: 'Can an AI assistant write it for me?',
      answer:
        'Yes. Give it the example and a list of your songs. Then open every link yourself, because AI assistants like to make them up.',
    },
    {
      question: 'Is my songbook uploaded?',
      answer:
        'No. It stays in the browser of the host screen until you close the tab. Keep the file, so that you can open it again for the next game.',
    },
  ];

  /**
   * Copies the example, so that it can be pasted into a text editor.
   */
  protected async copyExample(): Promise<void> {
    await this.clipboard?.writeText(exampleSongbook);
    this.isCopied.set(true);
  }
}
