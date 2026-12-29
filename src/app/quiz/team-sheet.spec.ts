import { PlayerCircle } from './player-circle';
import { TeamSheet } from './team-sheet';

describe('TeamSheet', () => {
  let players: PlayerCircle;
  let sheet: TeamSheet;

  beforeEach(() => {
    players = new PlayerCircle();
    sheet = new TeamSheet(players);
    ['Anna', 'Ben', 'Cleo', 'Dan', 'Eve'].forEach((name) => players.welcome(name, name));
  });

  /**
   * Counts the members of every team.
   */
  function countMembers(): number[] {
    return sheet.teams().map((team) => team.members.length);
  }

  it('lets everybody play alone at first', () => {
    expect(sheet.teams()).toEqual([]);
    expect(players.find('Anna')?.team()).toBeNull();
  });

  it('forms teams of nearly the same size', () => {
    sheet.draw(2);
    expect(sheet.teams().map((team) => team.name)).toEqual(['Team A', 'Team B']);
    expect(countMembers()).toEqual([3, 2]);
    sheet.draw(3);
    expect(countMembers()).toEqual([2, 2, 1]);
  });

  it('mixes the players', () => {
    const lineUps = new Set(
      Array.from({ length: 50 }, () => {
        sheet.draw(2);
        return sheet
          .teams()[0]
          .members.map((player) => player.name())
          .join();
      }),
    );
    expect(lineUps.size).toBeGreaterThan(1);
  });

  it('moves a player from team to team', () => {
    sheet.draw(3);
    const anna = players.find('Anna')!;
    anna.team.set('Team B');
    sheet.moveOn(anna);
    expect(anna.team()).toBe('Team C');
    sheet.moveOn(anna);
    expect(anna.team()).toBe('Team A');
  });

  it('puts latecomers into the smallest team', () => {
    sheet.draw(2);
    players.welcome('Finn', 'Finn');
    sheet.include(players.find('Finn')!);
    expect(countMembers()).toEqual([3, 3]);
  });

  it('lets returning players stay in their team', () => {
    sheet.draw(2);
    const anna = players.find('Anna')!;
    anna.team.set('Team A');
    anna.leave();
    players.welcome('Anna', 'Anna');
    sheet.include(anna);
    expect(anna.team()).toBe('Team A');
  });

  it('forgets the teams, even for players who are away', () => {
    sheet.draw(2);
    const anna = players.find('Anna')!;
    anna.leave();
    sheet.dissolve();
    expect(sheet.teams()).toEqual([]);
    players.welcome('Anna', 'Anna');
    sheet.include(anna);
    expect(anna.team()).toBeNull();
  });
});
