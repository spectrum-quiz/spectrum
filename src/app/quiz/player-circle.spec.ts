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
});
