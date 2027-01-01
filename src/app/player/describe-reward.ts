import { describePoints } from '../quiz/describe-points';
import { AnswerSummary } from '../room/game-snapshot';

/**
 * Says how many points a player gets for an answer.
 *
 * @param answer The answer. Somebody must have decided what it is worth.
 * @param readerId The `id` of the player who reads the text. They are addressed directly.
 * @returns For example "Anna gets 1 point" or "You get 2 points".
 */
export function describeReward({ player, points }: AnswerSummary, readerId: string): string {
  const subject = player.id === readerId ? 'You get' : `${player.name} gets`;
  return `${subject} ${describePoints(points ?? 0)}`;
}
