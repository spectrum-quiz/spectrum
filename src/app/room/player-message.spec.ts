import { readPlayerMessage } from './player-message';

describe('readPlayerMessage', () => {
  it('accepts messages this app understands', () => {
    expect(readPlayerMessage({ type: 'choose-team', teamId: 'team-1', more: 1 })).toEqual({
      type: 'choose-team',
      teamId: 'team-1',
    });
    expect(readPlayerMessage({ type: 'buzz' })).toEqual({ type: 'buzz' });
  });

  it('rejects everything else', () => {
    const nonsense = [null, 'buzz', {}, { type: 'win' }, { type: 'choose-team', teamId: 1 }];
    expect(nonsense.map(readPlayerMessage)).toEqual(nonsense.map(() => null));
  });

  it('tidies the name of a player', () => {
    const name = `  ${'A'.repeat(30)}`;
    expect(readPlayerMessage({ type: 'join', playerId: '1', name })).toEqual({
      type: 'join',
      playerId: '1',
      name: 'A'.repeat(20),
    });
    expect(readPlayerMessage({ type: 'join', playerId: '1', name: '  ' })).toBeNull();
  });
});
