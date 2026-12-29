import { findYoutubeVideoId } from './youtube-link';

describe('findYoutubeVideoId', () => {
  it.each([
    'https://www.youtube.com/watch?v=djV11Xbc914',
    'https://youtube.com/watch?list=PL123&v=djV11Xbc914&t=10s',
    'https://m.youtube.com/watch?v=djV11Xbc914',
    'https://music.youtube.com/watch?v=djV11Xbc914',
    'https://youtu.be/djV11Xbc914?si=share',
    'https://www.youtube.com/embed/djV11Xbc914',
    'https://www.youtube.com/shorts/djV11Xbc914',
  ])('finds the video id in %s', (link) => {
    expect(findYoutubeVideoId(link)).toBe('djV11Xbc914');
  });

  it.each([
    'djV11Xbc914',
    'https://example.com/watch?v=djV11Xbc914',
    'https://www.youtube.com/watch?v=too-short',
    'https://www.youtube.com/@a-ha',
    'https://youtu.be/',
  ])('rejects %s', (link) => {
    expect(findYoutubeVideoId(link)).toBeNull();
  });
});
