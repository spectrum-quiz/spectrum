import { TestBed } from '@angular/core/testing';
import { Ranking, RankingEntry } from './ranking';

describe('Ranking', () => {
  const anna: RankingEntry = { id: '1', name: 'Anna', points: 2, place: 1 };
  const ben: RankingEntry = { id: '2', name: 'Ben', points: 1, place: 2 };

  it('shows the place, the name and the points of everybody in the right order', async () => {
    const fixture = TestBed.createComponent(Ranking);
    const readLines = async (entries: readonly RankingEntry[]) => {
      fixture.componentRef.setInput('entries', entries);
      await fixture.whenStable();
      const lines = (fixture.nativeElement as HTMLElement).querySelectorAll('li');
      return Array.from(lines, (line) => line.textContent?.trim().replace(/\s+/g, ' '));
    };
    expect(await readLines([anna, ben])).toEqual(['1. Anna 2 points', '2. Ben 1 point']);
    expect(
      await readLines([
        { ...ben, points: 3, place: 1 },
        { ...anna, place: 2 },
      ]),
    ).toEqual(['1. Ben 3 points', '2. Anna 2 points']);
  });
});
