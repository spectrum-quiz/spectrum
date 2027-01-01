import { ComponentFixture, TestBed } from '@angular/core/testing';
import { pointsPerVerdict, Verdict } from '../../quiz/verdict';
import { AnswerSummary, GameSnapshot } from '../../room/game-snapshot';
import { RemoteControl } from './remote-control';

describe('RemoteControl', () => {
  const anna = { id: '1', name: 'Anna', teamId: null, points: 0 };
  const ben = { id: '2', name: 'Ben', teamId: null, points: 0 };
  const judged = vi.fn();
  let fixture: ComponentFixture<RemoteControl>;
  let element: HTMLElement;

  beforeEach(() => {
    judged.mockClear();
    fixture = TestBed.createComponent(RemoteControl);
    fixture.componentRef.setInput('playerId', anna.id);
    fixture.componentInstance.judged.subscribe(judged);
    element = fixture.nativeElement as HTMLElement;
  });

  /**
   * Shows the remote control of Anna after Ben has stolen her answer.
   */
  function show(verdictOfAnna: Verdict | null, verdictOfBen: Verdict | null): void {
    const canScore = verdictOfAnna !== 'right';
    const answers: readonly AnswerSummary[] = [
      {
        player: anna,
        verdict: verdictOfAnna,
        canScore: true,
        points: verdictOfAnna && pointsPerVerdict[verdictOfAnna],
      },
      {
        player: ben,
        verdict: verdictOfBen,
        canScore,
        points: canScore ? verdictOfBen && pointsPerVerdict[verdictOfBen] : 0,
      },
    ];
    const snapshot: Partial<GameSnapshot> = { phase: 'revealed', answers, nextStep: 'song' };
    fixture.componentRef.setInput('snapshot', snapshot);
    fixture.detectChanges();
  }

  /**
   * Looks for a button by the beginning of its label.
   */
  function findButton(label: string): HTMLButtonElement | undefined {
    return Array.from(element.querySelectorAll('button')).find((button) =>
      button.textContent?.trim().startsWith(label),
    );
  }

  /**
   * Presses a button.
   */
  function press(label: string): void {
    findButton(label)?.click();
    fixture.detectChanges();
  }

  it('asks about one answer after the other', () => {
    show(null, null);
    expect(element.textContent).toContain('What did you get right?');
    expect(element.textContent).not.toContain('Ben');
    press('Only one of them');
    expect(judged).toHaveBeenLastCalledWith({
      type: 'judge',
      playerId: '1',
      verdict: 'half-right',
    });

    show('half-right', null);
    expect(element.textContent).toContain('You get 1 point');
    expect(element.textContent).toContain('What did Ben get right?');
    expect(findButton('Next song')?.disabled).toBe(true);
    press('Artist and song');
    expect(judged).toHaveBeenLastCalledWith({ type: 'judge', playerId: '2', verdict: 'right' });

    show('half-right', 'right');
    expect(findButton('Next song')?.disabled).toBe(false);
  });

  it('asks again about an answer if the game leader has changed their mind', () => {
    show('wrong', 'half-right');
    press('Change');
    expect(element.textContent).toContain('What did you get right?');
    expect(element.textContent).toContain('Ben gets 1 point');
    press('Artist and song');
    expect(judged).toHaveBeenLastCalledWith({ type: 'judge', playerId: '1', verdict: 'right' });
  });

  it('does not ask about the stolen answer if the first one was right', () => {
    show('right', null);
    expect(element.textContent).toContain('What did you get right?');
    expect(element.textContent).toContain('Ben gets 0 points');
    expect(findButton('Change')).toBeUndefined();
    expect(findButton('Next song')?.disabled).toBe(false);
  });
});
