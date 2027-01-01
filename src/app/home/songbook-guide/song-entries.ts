/**
 * An explanation of one line in the description of a song.
 */
export interface SongEntry {
  /**
   * How the line looks in the example songbook.
   */
  readonly sample: string;

  /**
   * What the line means, in one or two short sentences.
   */
  readonly explanation: string;

  /**
   * Whether every song needs this line.
   */
  readonly isRequired: boolean;
}

/**
 * All lines that can describe a song, in the order in which the example songbook uses them.
 */
export const songEntries: readonly SongEntry[] = [
  {
    sample: '"title": "Take On Me"',
    explanation: 'The name of the song. This is what the players have to guess.',
    isRequired: true,
  },
  {
    sample: '"artist": "a-ha"',
    explanation: 'The person or band, which the players have to guess, too.',
    isRequired: true,
  },
  {
    sample: '"youtubeUrl": "https://www.youtube.com/watch?v=djV11Xbc914"',
    explanation: 'The link to the video. Simply copy it from YouTube.',
    isRequired: true,
  },
  {
    sample: '"startAt": "0:03"',
    explanation:
      'Where in the video the music starts, in minutes and seconds. Use it to skip a long intro.',
    isRequired: false,
  },
  {
    sample: '"year": 1985',
    explanation:
      'When the song came out. It puts the song into the right decade and is displayed together with the answer.',
    isRequired: false,
  },
  {
    sample: '"album": "Hunting High and Low"',
    explanation: 'The album of the song. It is displayed together with the answer.',
    isRequired: false,
  },
  {
    sample: '"genres": ["Pop", "Soul & Funk"]',
    explanation: 'The styles of music the song belongs to. One is enough.',
    isRequired: true,
  },
  {
    sample: '"tags": ["Sing along"]',
    explanation:
      'Whatever else connects your songs. They appear under “Specials”. A song with tags needs no genres.',
    isRequired: false,
  },
];
