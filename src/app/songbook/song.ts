/**
 * One piece of music that players have to recognise, together with everything the host screen shows
 * about it once the answer is revealed.
 */
export interface Song {
  /**
   * Name of the song, for example "Take On Me".
   */
  readonly title: string;

  /**
   * Person or band that performs the song, for example "a-ha".
   */
  readonly artist: string;

  /**
   * The short code YouTube uses to identify a video. In the address
   * `https://www.youtube.com/watch?v=djV11Xbc914` it is the part `djV11Xbc914`.
   */
  readonly youtubeVideoId: string;

  /**
   * How many seconds of the video are skipped before the music starts. Zero means "play from the
   * beginning".
   */
  readonly startAtSeconds: number;

  /**
   * The styles of music the song belongs to, for example "Pop" and "Disco". None of them is
   * repeated. The list is only empty if the song has {@link tags}.
   */
  readonly genres: readonly string[];

  /**
   * Everything else that connects the song with others, for example "Movies & TV" or "Party
   * Anthems". None of the tags is repeated. The list is only empty if the song has {@link genres}.
   */
  readonly tags: readonly string[];

  /**
   * Year the song came out, for example 1985. Missing if the author of the songbook did not provide
   * it.
   */
  readonly year?: number;

  /**
   * Album the song belongs to. Missing if the author of the songbook did not provide it.
   */
  readonly album?: string;
}

/**
 * Tells whether two entries of a songbook are the same song. Authors of long songbooks may list a
 * song twice by mistake, sometimes even with different videos.
 *
 * @param one The first song.
 * @param other The second song.
 * @returns `true` if both have the same video, or the same title and artist. Capital letters make
 *   no difference.
 */
export function isSameSong(one: Song, other: Song): boolean {
  return one.youtubeVideoId === other.youtubeVideoId || describe(one) === describe(other);
}

/**
 * Leaves out songs that are already in the list, so that every song is only there once.
 *
 * @param songs Any songs, for example those of a category.
 * @returns The songs in the same order. {@link isSameSong} says which ones count as the same. If a
 *   song is repeated, the first entry stays.
 */
export function withoutRepetitions(songs: readonly Song[]): readonly Song[] {
  const videoIds = new Set<string>();
  const descriptions = new Set<string>();
  return songs.filter((song) => {
    const isKnown = videoIds.has(song.youtubeVideoId) || descriptions.has(describe(song));
    videoIds.add(song.youtubeVideoId);
    descriptions.add(describe(song));
    return !isKnown;
  });
}

/**
 * Names a song in such a way that the same song always gets the same name.
 *
 * @param song The song to name.
 * @returns Title and artist in small letters.
 */
function describe({ title, artist }: Song): string {
  return `${title}\n${artist}`.toLowerCase();
}
