import { TestBed } from '@angular/core/testing';
import { GameSnapshot } from '../../room/game-snapshot';
import { Handset } from './handset';

describe('Handset', () => {
  const anna = { id: '1', name: 'Anna' };
  const ben = { id: '2', name: 'Ben' };

  /**
   * Shows the handset of Anna in a certain state of the game.
   */
  function show(changes: Partial<GameSnapshot>): HTMLElement {
    const snapshot: GameSnapshot = {
      phase: 'lobby',
      currentPlayer: anna,
      answeringPlayer: null,
      secondsLeft: 0,
      answerSeconds: 10,
      categories: [
        { name: 'Rock', songsLeft: 2 },
        { name: 'Pop', songsLeft: 0 },
      ],
      nextStep: 'category',
      revealedSong: null,
      ...changes,
    };
    const fixture = TestBed.createComponent(Handset);
    fixture.componentRef.setInput('snapshot', snapshot);
    fixture.componentRef.setInput('playerId', anna.id);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /**
   * Collects the labels of all buttons that can be pressed.
   */
  function findActiveButtons(element: HTMLElement): (string | undefined)[] {
    return Array.from(element.querySelectorAll('button:not(:disabled)'), (button) =>
      button.textContent?.trim().replace(/\s+/g, ' '),
    );
  }

  it('offers the remaining categories to the player who has the turn', () => {
    expect(findActiveButtons(show({ phase: 'choosing' }))).toEqual(['Rock 2 songs']);
  });

  it('lets all other players wait', () => {
    const element = show({ phase: 'choosing', currentPlayer: ben });
    expect(element.textContent).toContain('Ben is choosing');
    expect(findActiveButtons(element)).toEqual([]);
  });

  it('activates the buzzer only while the music plays', () => {
    expect(findActiveButtons(show({ phase: 'cueing' }))).toEqual([]);
    expect(findActiveButtons(show({ phase: 'listening' }))).toEqual(['BUZZ']);
    expect(findActiveButtons(show({ phase: 'answering', answeringPlayer: ben }))).toEqual([]);
  });

  it('shows the remaining time to the player who is answering', () => {
    const element = show({ phase: 'answering', answeringPlayer: anna, secondsLeft: 7 });
    expect(element.textContent).toContain('Say the answer!');
    expect(element.querySelector('[role="timer"]')?.textContent?.trim()).toBe('7');
  });

  it('lets only the next player continue after the answer was revealed', () => {
    expect(findActiveButtons(show({ phase: 'revealed' }))).toEqual(['Continue']);
    expect(findActiveButtons(show({ phase: 'revealed', currentPlayer: ben }))).toEqual([]);
  });

  it('announces another song from the same category', () => {
    const element = show({ phase: 'revealed', nextStep: 'song' });
    expect(element.textContent).toContain('Another song from this category follows.');
    expect(findActiveButtons(element)).toEqual(['Next song']);
  });
});
