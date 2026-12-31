import { PlayerCircle } from './player-circle';
import { Scoreboard } from './scoreboard';

describe('Scoreboard', () => {
  let players: PlayerCircle;
  let scoreboard: Scoreboard;

  beforeEach(() => {
    players = new PlayerCircle();
    ['Anna', 'Ben', 'Cleo', 'Dan'].forEach((name) => players.welcome(name, name));
    scoreboard = new Scoreboard(players);
  });

  /**
   * Gives points to a player with a certain name.
   */
  function give(name: string, points: number): void {
    scoreboard.add(players.find(name)!, points);
  }

  /**
   * Describes a ranking in a short way, for example "1 Ben 3".
   */
  function read(ranking: Scoreboard['playerRanking']): string[] {
    return ranking().map(({ place, name, points }) => `${place} ${name} ${points}`);
  }

  it('lists everybody without any points at first', () => {
    expect(read(scoreboard.playerRanking)).toEqual(['1 Anna 0', '1 Ben 0', '1 Cleo 0', '1 Dan 0']);
    expect(scoreboard.teamRanking()).toEqual([]);
    expect(scoreboard.winners()).toEqual([]);
  });

  it('sorts the players by their points and lets equally good ones share a place', () => {
    give('Dan', 2);
    give('Cleo', 1);
    give('Cleo', 1);
    give('Ben', 1);
    expect(read(scoreboard.playerRanking)).toEqual(['1 Cleo 2', '1 Dan 2', '3 Ben 1', '4 Anna 0']);
    expect(scoreboard.winners().map(({ name }) => name)).toEqual(['Cleo', 'Dan']);
  });

  it('can take points away again', () => {
    give('Ben', 2);
    give('Ben', -2);
    expect(scoreboard.pointsOf(players.find('Ben')!)).toBe(0);
    expect(scoreboard.winners()).toEqual([]);
  });

  it('adds up the points of all members of a team', () => {
    players.teams.prepare();
    const [teamA, teamB] = players.teams.teams();
    players.find('Anna')?.team.set(teamA);
    ['Ben', 'Cleo'].forEach((name) => players.find(name)?.team.set(teamB));
    give('Anna', 2);
    give('Ben', 2);
    give('Cleo', 1);
    players.find('Cleo')?.leave();
    expect(read(scoreboard.teamRanking)).toEqual(['1 Team B 3', '2 Team A 2']);
    expect(scoreboard.winners().map(({ name }) => name)).toEqual(['Team B']);
  });

  it('keeps players who lose the connection, but not those who left before the game', () => {
    players.find('Anna')?.leave();
    scoreboard = new Scoreboard(players);
    players.find('Ben')?.leave();
    players.welcome('Eve', 'Eve');
    expect(read(scoreboard.playerRanking)).toEqual(['1 Ben 0', '1 Cleo 0', '1 Dan 0', '1 Eve 0']);
  });

  it('can be restored', () => {
    give('Ben', 3);
    const restored = new Scoreboard(players);
    restored.restore([...scoreboard.takeNotes(), { playerId: 'unknown', points: 5 }]);
    expect(restored.playerRanking()).toEqual(scoreboard.playerRanking());
  });
});
