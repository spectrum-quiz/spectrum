/**
 * Web addresses that belong to YouTube and look like `https://<host>/watch?v=<video id>`.
 */
const youtubeHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'];

/**
 * The address YouTube uses for short links, which look like `https://youtu.be/<video id>`.
 */
const shortLinkHost = 'youtu.be';

/**
 * Matches addresses that carry the video id in their path, for example `/embed/<video id>`.
 */
const videoPath = /^\/(?:embed|shorts|live)\/([^/]+)/;

/**
 * Describes what every YouTube video id looks like: exactly 11 letters, digits, dashes or
 * underscores.
 */
const videoIdFormat = /^[\w-]{11}$/;

/**
 * Finds the video id inside a YouTube link.
 *
 * YouTube has several kinds of links for the same video (from the address bar, the "Share" button,
 * YouTube Music and so on). This function understands all common ones, so people can paste any of
 * them.
 *
 * @param link The web address somebody copied from YouTube.
 * @returns The 11 character video id, or `null` if the text is not a link to a YouTube video.
 */
export function findYoutubeVideoId(link: string): string | null {
  if (!URL.canParse(link)) {
    return null;
  }

  const { hostname, pathname, searchParams } = new URL(link);
  let videoId: string | null | undefined;
  if (hostname === shortLinkHost) {
    videoId = pathname.slice(1);
  } else if (youtubeHosts.includes(hostname)) {
    videoId = searchParams.get('v') ?? videoPath.exec(pathname)?.[1];
  }

  return videoId && videoIdFormat.test(videoId) ? videoId : null;
}
