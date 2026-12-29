import { PlayerCircle } from './player-circle';

describe('PlayerCircle', () => {
  /**
   * Creates a circle of three players in which nobody has the turn yet.
   */
  function createCircle(): PlayerCircle {
    const circle = new PlayerCircle();
    circle.welcome('1', 'Anna');
    circle.welcome('2', 'Ben');
    circle.welcome('3', 'Cleo');
    return circle;
  }

  it('passes the turn around the circle', () => {
    const circle = createCircle();
    const turns = Array.from({ length: 4 }, () => {
      circle.passTurn();
      return circle.currentPlayer()?.name();
    });
    expect(turns).toEqual(['Anna', 'Ben', 'Cleo', 'Anna']);
  });

  it('skips players who are away', () => {
    const circle = createCircle();
    circle.passTurn();
    circle.find('2')?.leave();
    circle.passTurn();
    expect(circle.currentPlayer()?.name()).toBe('Cleo');
  });

  it('lets teams take turns, no matter how many members they have', () => {
    const circle = createCircle();
    circle.welcome('4', 'Dan');
    circle.teams.prepare();
    const [teamA, teamB] = circle.teams.teams();
    ['1', '2', '3'].forEach((id) => circle.find(id)?.team.set(teamA));
    circle.find('4')?.team.set(teamB);
    const turns = Array.from({ length: 6 }, () => {
      circle.passTurn();
      return circle.currentPlayer()?.name();
    });
    expect(turns).toEqual(['Anna', 'Dan', 'Ben', 'Dan', 'Cleo', 'Dan']);
  });

  it('skips players who have not chosen a team yet', () => {
    const circle = createCircle();
    circle.teams.prepare();
    circle.find('3')?.team.set(circle.teams.teams()[0]);
    circle.passTurn();
    expect(circle.currentPlayer()?.name()).toBe('Cleo');
  });

  it('gives returning players their old seat', () => {
    const circle = createCircle();
    circle.find('1')?.leave();
    circle.welcome('1', 'Annabel');
    expect(circle.presentPlayers().map((player) => player.name())).toEqual([
      'Annabel',
      'Ben',
      'Cleo',
    ]);
  });

  it('can be restored with all seats, teams and turns', () => {
    const circle = createCircle();
    circle.teams.prepare();
    const [teamA, teamB] = circle.teams.teams();
    teamB.customName.set('The Queens');
    circle.find('1')?.team.set(teamA);
    circle.find('2')?.team.set(teamB);
    circle.passTurn();

    const restored = new PlayerCircle();
    restored.restore(structuredClone(circle.takeNotes()));
    expect(restored.takeNotes()).toEqual(circle.takeNotes());
    expect(restored.presentPlayers()).toEqual([]);
    expect(restored.missingPlayers()).toHaveLength(3);
    expect(restored.currentPlayer()?.name()).toBe('Anna');

    restored.welcome('1', 'Anna');
    expect(restored.welcome('2', 'Ben').team()?.name()).toBe('The Queens');
    expect(restored.isUndecided(restored.welcome('3', 'Cleo'))).toBe(true);
    restored.passTurn();
    expect(restored.currentPlayer()?.name()).toBe('Ben');
    restored.teams.add();
    expect(new Set(restored.teams.teams().map((team) => team.id)).size).toBe(3);
  });
});
