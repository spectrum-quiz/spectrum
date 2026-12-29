/**
 * One piece of music that players have to recognise, together with everything the TV shows about it
 * once the answer is revealed.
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
   * Year the song came out, for example 1985. Missing if the author of the songbook did not provide
   * it.
   */
  readonly year?: number;

  /**
   * Album the song belongs to. Missing if the author of the songbook did not provide it.
   */
  readonly album?: string;
}
