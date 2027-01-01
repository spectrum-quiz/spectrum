import { TestBed } from '@angular/core/testing';
import { AnswerSummary, GameSnapshot } from '../../room/game-snapshot';
import { Handset } from './handset';

describe('Handset', () => {
  const anna = { id: '1', name: 'Anna', teamId: null, points: 5 };
  const ben = { id: '2', name: 'Ben', teamId: null, points: 0 };
  const answerOfAnna: AnswerSummary = { player: anna, verdict: null, canScore: true, points: null };
  const answerOfBen: AnswerSummary = { ...answerOfAnna, player: ben };
  const teams = [
    { id: 'a', name: 'Team A' },
    { id: 'b', name: 'Team B' },
  ];

  /**
   * Shows the handset of Anna in a certain state of the game.
   */
  function show(changes: Partial<GameSnapshot>): HTMLElement {
    const snapshot: GameSnapshot = {
      phase: 'lobby',
      teams: [],
      players: [anna, ben],
      leader: ben,
      currentPlayer: anna,
      answers: [],
      possibleThieves: [],
      secondsLeft: 0,
      answerSeconds: 10,
      categories: [
        { name: 'Rock', section: 'genres', songsLeft: 2, isAvailable: true },
        { name: 'Pop', section: 'genres', songsLeft: 0, isAvailable: false },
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

  it('offers the teams to a player who has none, even during the game', () => {
    const players = [anna, { ...ben, teamId: 'b' }];
    for (const phase of ['lobby', 'choosing', 'listening'] as const) {
      const element = show({ phase, teams, players });
      expect(element.textContent).toContain('Choose your team');
      expect(findActiveButtons(element)).toEqual(['Team A Nobody yet', 'Team B Ben']);
    }
    expect(show({ phase: 'finished', teams, players }).textContent).not.toContain('Choose your');
  });

  it('does not ask for a team before the host screen has added the player to the game', () => {
    expect(show({ teams, players: [] }).textContent).not.toContain('Choose your team');
  });

  it('tells the player who else is in the team', () => {
    const players = [anna, ben, { ...ben, id: '3', name: 'Cleo' }].map((player) => ({
      ...player,
      teamId: 'a',
    }));
    const readText = (changes: Partial<GameSnapshot>) =>
      show({ teams, ...changes }).textContent?.replace(/\s+/g, ' ');
    expect(readText({ players })).toContain('You play in Team A with Ben and Cleo');
    expect(readText({ players, phase: 'choosing', currentPlayer: players[1] })).toContain(
      'You are in the same team',
    );
  });

  it('activates the buzzer only while the music plays', () => {
    expect(findActiveButtons(show({ phase: 'cueing' }))).toEqual([]);
    expect(findActiveButtons(show({ phase: 'listening' }))).toEqual(['BUZZ']);
    expect(findActiveButtons(show({ phase: 'answering', answers: [answerOfBen] }))).toEqual([]);
  });

  it('offers a second buzzer as soon as the player may steal the answer', () => {
    const element = show({ phase: 'answering', answers: [answerOfBen], possibleThieves: ['1'] });
    expect(element.textContent).toContain('Ben is answering');
    expect(element.textContent).toContain('Steal it!');
    expect(findActiveButtons(element)).toEqual(['STEAL']);
  });

  it('tells everybody when somebody has stolen the answer', () => {
    const readText = (answers: readonly AnswerSummary[]) =>
      show({ phase: 'answering', answers }).textContent;
    expect(readText([answerOfAnna, answerOfBen])).toContain('Ben steals!');
    expect(readText([answerOfBen, answerOfAnna])).toContain('Say the answer!');
  });

  it('shows the remaining time to the player who is answering', () => {
    const element = show({ phase: 'answering', answers: [answerOfAnna], secondsLeft: 7 });
    expect(element.textContent).toContain('Say the answer!');
    expect(element.querySelector('[role="timer"]')?.textContent?.trim()).toBe('7');
  });

  it('lets only the game leader reveal the answer and continue', () => {
    expect(findActiveButtons(show({ phase: 'revealed' }))).toEqual([]);

    const findLeaderButtons = (phase: GameSnapshot['phase']) =>
      findActiveButtons(show({ phase, leader: anna }));
    expect(findLeaderButtons('listening')).toEqual(['BUZZ', 'Nobody knows? Reveal it']);
    expect(findLeaderButtons('answering')).toEqual(['Reveal now']);
    expect(findActiveButtons(show({ phase: 'revealed', leader: anna }))).toEqual(['Continue']);
  });

  it('lets the game leader continue only after they have judged the answer', () => {
    const verdicts = ['Artist and song 2 points', 'Only one of them 1 point', 'Nothing 0 points'];
    const revealed = { phase: 'revealed', leader: anna } as const;
    const element = show({ ...revealed, answers: [answerOfBen] });
    expect(element.textContent).toContain('What did Ben get right?');
    expect(findActiveButtons(element)).toEqual(verdicts);

    const judgedAnswer = { ...answerOfBen, verdict: 'half-right', points: 1 } as const;
    const judged = show({ ...revealed, answers: [judgedAnswer] });
    expect(findActiveButtons(judged)).toEqual([...verdicts, 'Continue']);
    expect(judged.querySelector('[aria-pressed="true"]')?.textContent).toContain('1 point');
  });

  it('tells everybody else how many points the answer was worth', () => {
    const readText = (...answers: AnswerSummary[]) =>
      show({ phase: 'revealed', answers }).textContent;
    const answerOfCleo = { ...answerOfAnna, player: { ...anna, id: '3', name: 'Cleo' } };
    expect(readText(answerOfAnna)).toContain('Ben decides how many points you get.');
    expect(readText(answerOfCleo, answerOfAnna)).toContain('how many points Cleo gets.');
    expect(readText(answerOfBen)).toContain('Ben decides how many points they get.');

    const judgedAnswer = { ...answerOfCleo, verdict: 'half-right', points: 1 } as const;
    const secondQuestion = readText(judgedAnswer, answerOfAnna);
    expect(secondQuestion).toContain('Cleo gets 1 point.');
    expect(secondQuestion).toContain('Ben decides how many points you get.');
    expect(readText({ ...answerOfAnna, verdict: 'right', points: 2 })).toContain(
      'You get 2 points.',
    );
  });

  it('tells the players their points at the end of the game', () => {
    expect(show({ phase: 'finished' }).textContent).toContain('You have 5 points.');
  });

  it('tells the game leader about their role before the game starts', () => {
    expect(show({ leader: anna }).textContent).toContain('You are the game leader');
    expect(show({ leader: ben }).textContent).not.toContain('You are the game leader');
  });

  it('announces another song from the same category', () => {
    const element = show({ phase: 'revealed', nextStep: 'song', leader: anna });
    expect(element.textContent).toContain('Another song from this category follows.');
    expect(findActiveButtons(element)).toEqual(['Next song']);
  });
});
