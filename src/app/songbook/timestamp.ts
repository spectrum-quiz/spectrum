/**
 * Matches a position in a video the way YouTube writes it: minutes and seconds, with the hours in
 * front if the video is that long. The hours, minutes and seconds are captured one by one.
 */
const timestampFormat = /^(?:(\d{1,2}):)?([0-5]?\d):([0-5]\d)$/;

/**
 * Converts a position in a video into seconds.
 *
 * @param timestamp The position as YouTube shows it, for example "1:05" or "1:02:30".
 * @returns The number of seconds from the beginning of the video, for example 65 for "1:05". It is
 *   `null` if the text is not written like that.
 */
export function timestampToSeconds(timestamp: string): number | null {
  const parts = timestampFormat.exec(timestamp);
  if (!parts) {
    return null;
  }

  const [, hours = '0', minutes, seconds] = parts;
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
}
