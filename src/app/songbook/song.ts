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
   * Short descriptions of the song, for example "80s synth-pop" and "One-hit wonders". Every tag is
   * the name of a category the song belongs to. There is always at least one, and none of them is
   * repeated.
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
  const describe = ({ title, artist }: Song) => `${title}\n${artist}`.toLowerCase();
  return one.youtubeVideoId === other.youtubeVideoId || describe(one) === describe(other);
}
