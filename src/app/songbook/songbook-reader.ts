import { Song } from './song';
import { Songbook } from './songbook';
import { SongbookError } from './songbook-error';
import { timestampToSeconds } from './timestamp';
import { findYoutubeVideoId } from './youtube-link';

/**
 * A piece of the file whose named entries can be looked up, but whose content has not been checked
 * yet.
 */
type UncheckedEntries = Readonly<Record<string, unknown>>;

/**
 * Reads songbook files, like a person who proofreads a document.
 *
 * The files are written by hand, so mistakes are normal. The reader checks every entry and notes
 * each problem with the exact place where it was found. Only a file without any problem becomes a
 * {@link Songbook}.
 */
export class SongbookReader {
  /**
   * Mistakes found so far in the file that is currently being read.
   */
  private problems: string[] = [];

  /**
   * Turns the text of a songbook file into a songbook that is ready to be played.
   *
   * @param text Complete content of the file, which must be written in the JSON format.
   * @returns The finished songbook.
   * @throws {SongbookError} If the file contains at least one mistake. The error lists all of them.
   */
  read(text: string): Songbook {
    this.problems = [];
    const songbook = this.readSongbook(this.parse(text));
    if (this.problems.length > 0) {
      throw new SongbookError(this.problems);
    }
    return songbook;
  }

  /**
   * Checks that the text follows the general JSON rules (matching brackets, commas, quotes and so
   * on).
   *
   * @param text Complete content of the file.
   * @returns The content in a form the program can walk through. Its entries are still unchecked.
   * @throws {SongbookError} If the text is not JSON, because then nothing else in it can be read
   *   either.
   */
  private parse(text: string): unknown {
    try {
      return JSON.parse(text);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new SongbookError([`The file is not valid JSON. ${reason}`]);
    }
  }

  /**
   * Reads the outermost level of the file.
   *
   * @param content Everything found in the file.
   * @returns The songbook. It may be incomplete if problems were noted on the way.
   */
  private readSongbook(content: unknown): Songbook {
    const place = 'The songbook';
    const entries = this.readEntries(content, place);
    const title = this.readText(entries, 'title', place);
    const songs = this.readList(entries, 'songs', place).map((song, index) =>
      this.readSong(song, `Song ${index + 1}`),
    );
    return { title, songs };
  }

  /**
   * Reads one song.
   *
   * @param content The part of the file that describes the song.
   * @param place Where this song is located, for example "Song 5". Used in problem descriptions.
   * @returns The song. It may be incomplete if problems were noted on the way.
   */
  private readSong(content: unknown, place: string): Song {
    const entries = this.readEntries(content, place);
    return {
      title: this.readText(entries, 'title', place),
      artist: this.readText(entries, 'artist', place),
      youtubeVideoId: this.readVideoId(entries, place),
      startAtSeconds: this.readStart(entries, place),
      ...this.readGenresAndTags(entries, place),
      year: this.readOptionalWholeNumber(entries, 'year', place),
      album: this.readOptionalText(entries, 'album', place),
    };
  }

  /**
   * Makes sure a part of the file is a group of named entries, written in curly brackets: `{ ...
   * }`.
   *
   * @param content The part of the file to look at.
   * @param place Where this part is located. Used in problem descriptions.
   * @returns The named entries, or an empty group if the part is something else.
   */
  private readEntries(content: unknown, place: string): UncheckedEntries {
    if (typeof content === 'object' && content !== null && !Array.isArray(content)) {
      return content as UncheckedEntries;
    }
    this.problems.push(`${place} must be an object in curly brackets.`);
    return {};
  }

  /**
   * Reads an entry that must be a list with at least one element, written in square brackets: `[
   * ... ]`.
   *
   * @param entries The group that contains the entry.
   * @param key Name of the entry.
   * @param place Where the group is located. Used in problem descriptions.
   * @returns The unchecked elements of the list, or an empty list if the entry is missing or wrong.
   */
  private readList(entries: UncheckedEntries, key: string, place: string): readonly unknown[] {
    const value = entries[key];
    if (Array.isArray(value) && value.length > 0) {
      return value;
    }
    this.problems.push(`${place} needs "${key}", a list with at least one entry.`);
    return [];
  }

  /**
   * Reads an entry that must contain some text.
   *
   * @param entries The group that contains the entry.
   * @param key Name of the entry.
   * @param place Where the group is located. Used in problem descriptions.
   * @returns The text without surrounding spaces, or an empty text if the entry is missing or
   *   wrong.
   */
  private readText(entries: UncheckedEntries, key: string, place: string): string {
    const value = entries[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    this.problems.push(`${place} needs "${key}", a text that is not empty.`);
    return '';
  }

  /**
   * Reads a text entry that the author is allowed to leave out.
   *
   * @param entries The group that contains the entry.
   * @param key Name of the entry.
   * @param place Where the group is located. Used in problem descriptions.
   * @returns The text without surrounding spaces, or `undefined` if the entry was left out.
   */
  private readOptionalText(
    entries: UncheckedEntries,
    key: string,
    place: string,
  ): string | undefined {
    return entries[key] === undefined ? undefined : this.readText(entries, key, place);
  }

  /**
   * Reads a number entry that the author is allowed to leave out, for example the release year.
   *
   * @param entries The group that contains the entry.
   * @param key Name of the entry.
   * @param place Where the group is located. Used in problem descriptions.
   * @returns The number, or `undefined` if the entry was left out or is wrong.
   */
  private readOptionalWholeNumber(
    entries: UncheckedEntries,
    key: string,
    place: string,
  ): number | undefined {
    const value = entries[key];
    if (value === undefined) {
      return undefined;
    }
    if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
      return value;
    }
    this.problems.push(`${place} has a "${key}" that is not a whole number of zero or more.`);
    return undefined;
  }

  /**
   * Reads the YouTube link of a song and picks out the video id.
   *
   * @param entries The group that describes the song.
   * @param place Where the song is located. Used in problem descriptions.
   * @returns The video id, or an empty text if the link is missing or does not lead to a YouTube
   *   video.
   */
  private readVideoId(entries: UncheckedEntries, place: string): string {
    const link = this.readText(entries, 'youtubeUrl', place);
    if (!link) {
      return '';
    }

    const videoId = findYoutubeVideoId(link);
    if (!videoId) {
      this.problems.push(`${place} has a "youtubeUrl" that is not a link to a YouTube video.`);
    }
    return videoId ?? '';
  }

  /**
   * Finds out at which position of the video a song starts. Authors can write it as a timestamp,
   * such as `"startAt": "1:05"`, or as a number of seconds, such as `"startAtSeconds": 65`. If both
   * are there, the timestamp counts.
   *
   * @param entries The group that describes the song.
   * @param place Where the song is located. Used in problem descriptions.
   * @returns The number of seconds to skip. It is zero if the author left the position out or if it
   *   is wrong.
   */
  private readStart(entries: UncheckedEntries, place: string): number {
    const timestamp = entries['startAt'];
    if (timestamp === undefined) {
      return this.readOptionalWholeNumber(entries, 'startAtSeconds', place) ?? 0;
    }

    const seconds = typeof timestamp === 'string' ? timestampToSeconds(timestamp.trim()) : null;
    if (seconds === null) {
      this.problems.push(`${place} has a "startAt" that is not a timestamp like "1:05".`);
    }
    return seconds ?? 0;
  }

  /**
   * Reads to which genres a song belongs and which tags it has. Authors may leave out one of the
   * two lists, but not both, because the players could never choose the song then.
   *
   * @param entries The group that describes the song.
   * @param place Where the song is located. Used in problem descriptions.
   * @returns Both lists.
   */
  private readGenresAndTags(
    entries: UncheckedEntries,
    place: string,
  ): Pick<Song, 'genres' | 'tags'> {
    const isEmpty = (value: unknown) =>
      value === undefined || (Array.isArray(value) && value.length === 0);
    if (isEmpty(entries['genres']) && isEmpty(entries['tags'])) {
      this.problems.push(`${place} needs "genres" or "tags", a list with at least one entry.`);
    }
    return {
      genres: this.readOptionalNames(entries, 'genres', place),
      tags: this.readOptionalNames(entries, 'tags', place),
    };
  }

  /**
   * Reads a list of names that the author is allowed to leave out.
   *
   * @param entries The group that contains the entry.
   * @param key Name of the entry.
   * @param place Where the group is located. Used in problem descriptions.
   * @returns The names without surrounding spaces. If a name is repeated, only the first one is
   *   kept. The list is empty if the entry was left out or is wrong.
   */
  private readOptionalNames(
    entries: UncheckedEntries,
    key: string,
    place: string,
  ): readonly string[] {
    const value = entries[key] ?? [];
    if (!Array.isArray(value)) {
      this.problems.push(`${place} has "${key}" that are not a list in square brackets.`);
      return [];
    }

    const names = new Map<string, string>();
    for (const name of value) {
      if (typeof name !== 'string' || !name.trim()) {
        this.problems.push(
          `${place} has an entry in "${key}" that is not a text or that is empty.`,
        );
        continue;
      }
      const spelling = name.trim().toLowerCase();
      names.set(spelling, names.get(spelling) ?? name.trim());
    }
    return [...names.values()];
  }
}
