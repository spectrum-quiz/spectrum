import { nameDecade } from './decade';

describe('nameDecade', () => {
  it.each([
    [1980, '80s'],
    [1989, '80s'],
    [1999, '90s'],
    [2000, '2000s'],
    [2026, '2020s'],
  ])('sorts the year %i into the %s', (year, decade) => {
    expect(nameDecade(year)).toBe(decade);
  });

  it('knows no decade for older songs and for songs without a year', () => {
    expect(nameDecade(1979)).toBeNull();
    expect(nameDecade(undefined)).toBeNull();
  });
});
