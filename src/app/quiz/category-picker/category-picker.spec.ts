import { TestBed } from '@angular/core/testing';
import { CategorySummary } from '../category-summary';
import { CategoryPicker } from './category-picker';

describe('CategoryPicker', () => {
  const eighties = { name: '80s', section: 'decades', songsLeft: 3, isAvailable: true } as const;
  const rock = { name: 'Rock', section: 'genres', songsLeft: 1, isAvailable: true } as const;
  const disco = { name: 'Disco', section: 'genres', songsLeft: 2, isAvailable: false } as const;
  const movies = { name: 'Movies', section: 'specials', songsLeft: 0, isAvailable: false } as const;

  /**
   * Displays some categories.
   *
   * @returns The content of every section as plain text, in the order in which it is displayed.
   */
  function showSections(...categories: CategorySummary[]): string[] {
    const fixture = TestBed.createComponent(CategoryPicker);
    fixture.componentRef.setInput('categories', categories);
    fixture.detectChanges();
    const sections = (fixture.nativeElement as HTMLElement).querySelectorAll('section');
    return [...sections].map(({ textContent }) => textContent.replace(/\s+/g, ' ').trim());
  }

  it('groups the categories by their sections', () => {
    expect(showSections(movies, rock, eighties, disco)).toEqual([
      'Decades 80s 3 songs',
      'Genres Rock 1 song Disco Already played',
      'Specials Movies Used up',
    ]);
  });

  it('needs no headings if there is only one section', () => {
    expect(showSections(rock, disco)).toEqual(['Rock 1 song Disco Already played']);
  });

  it('hands over the category somebody has chosen', () => {
    const fixture = TestBed.createComponent(CategoryPicker);
    fixture.componentRef.setInput('categories', [eighties, rock]);
    fixture.detectChanges();
    const chosen: string[] = [];
    fixture.componentInstance.chosen.subscribe((name) => chosen.push(name));

    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    buttons[1].click();
    expect(chosen).toEqual(['Rock']);
  });
});
