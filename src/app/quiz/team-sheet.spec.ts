import { PlayerCircle } from './player-circle';
import { TeamSheet } from './team-sheet';

describe('TeamSheet', () => {
  let players: PlayerCircle;
  let sheet: TeamSheet;

  beforeEach(() => {
    players = new PlayerCircle();
    sheet = players.teams;
    ['Anna', 'Ben', 'Cleo', 'Dan', 'Eve'].forEach((name) => players.welcome(name, name));
  });

  /**
   * Counts the members of every team.
   */
  function countMembers(): number[] {
    return sheet.teams().map((team) => team.members().length);
  }

  /**
   * Lists the names of all teams.
   */
  function listNames(): string[] {
    return sheet.teams().map((team) => team.name());
  }

  it('is empty at first, so that everybody plays alone', () => {
    expect(sheet.teams()).toEqual([]);
    expect(players.undecidedPlayers()).toEqual([]);
    expect(players.activePlayers()).toHaveLength(5);
  });

  it('offers two empty teams that the players can join', () => {
    sheet.prepare();
    sheet.prepare();
    expect(listNames()).toEqual(['Team A', 'Team B']);
    expect(players.undecidedPlayers()).toHaveLength(5);

    players.find('Anna')!.team.set(sheet.teams()[1]);
    expect(countMembers()).toEqual([0, 1]);
    expect(players.activePlayers()).toEqual([players.find('Anna')]);
  });

  it('keeps the members of a team that is renamed', () => {
    sheet.prepare();
    const [team] = sheet.teams();
    players.find('Anna')!.team.set(team);
    team.customName.set('  The Queens ');
    expect(listNames()).toEqual(['The Queens', 'Team B']);
    expect(countMembers()).toEqual([1, 0]);

    team.customName.set(' ');
    expect(listNames()).toEqual(['Team A', 'Team B']);
  });

  it('limits the number of teams', () => {
    sheet.prepare();
    expect(sheet.canRemove()).toBe(false);
    sheet.remove(sheet.teams()[0]);
    expect(sheet.teams()).toHaveLength(2);

    Array.from({ length: 10 }, () => sheet.add());
    expect(sheet.canAdd()).toBe(false);
    expect(sheet.teams()).toHaveLength(6);
  });

  it('lets the members of a removed team choose again, even if they are away', () => {
    sheet.prepare();
    sheet.add();
    const team = sheet.teams()[1];
    const anna = players.find('Anna')!;
    anna.team.set(team);
    anna.leave();
    sheet.remove(team);
    players.welcome('Anna', 'Anna');
    expect(players.isUndecided(anna)).toBe(true);

    sheet.add();
    expect(listNames()).toEqual(['Team A', 'Team C', 'Team B']);
    expect(sheet.find(team.id)).toBeUndefined();
  });

  it('distributes the players evenly', () => {
    sheet.prepare();
    sheet.mix();
    expect(countMembers()).toEqual([3, 2]);
    sheet.add();
    sheet.mix();
    expect(countMembers()).toEqual([2, 2, 1]);
  });

  it('distributes the players at random', () => {
    sheet.prepare();
    const lineUps = new Set(
      Array.from({ length: 50 }, () => {
        sheet.mix();
        return sheet
          .teams()[0]
          .members()
          .map((player) => player.name())
          .join();
      }),
    );
    expect(lineUps.size).toBeGreaterThan(1);
  });

  it('lets returning players stay in their team', () => {
    sheet.prepare();
    const anna = players.find('Anna')!;
    anna.team.set(sheet.teams()[1]);
    anna.leave();
    expect(countMembers()).toEqual([0, 0]);
    players.welcome('Anna', 'Annabel');
    expect(countMembers()).toEqual([0, 1]);
  });

  it('forgets the teams, even for players who are away', () => {
    sheet.prepare();
    sheet.mix();
    const anna = players.find('Anna')!;
    anna.leave();
    sheet.dissolve();
    expect(sheet.teams()).toEqual([]);
    expect(anna.team()).toBeNull();
  });
});
