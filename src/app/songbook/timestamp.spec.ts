import { timestampToSeconds } from './timestamp';

describe('timestampToSeconds', () => {
  it.each([
    ['0:00', 0],
    ['0:45', 45],
    ['1:05', 65],
    ['01:05', 65],
    ['12:30', 750],
    ['1:02:30', 3750],
  ])('understands %s', (timestamp, seconds) => {
    expect(timestampToSeconds(timestamp)).toBe(seconds);
  });

  it.each(['', '45', '1:5', '1:60', '61:00', '-1:05', '1.05', '1m5s'])('rejects "%s"', (text) => {
    expect(timestampToSeconds(text)).toBeNull();
  });
});
