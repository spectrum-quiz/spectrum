import { Component, computed, input, output, signal } from '@angular/core';
import { describePoints } from '../../quiz/describe-points';
import { Verdict, isVerdict, pointsPerVerdict } from '../../quiz/verdict';
import { AnswerSummary, GameSnapshot } from '../../room/game-snapshot';
import { JudgeMessage } from '../../room/player-message';
import { Button } from '../../ui/button/button';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';
import { describeReward } from '../describe-reward';

/**
 * Everything a player can get right, together with the resulting verdict.
 */
const verdictLabels: readonly { readonly verdict: Verdict; readonly label: string }[] = [
  { verdict: 'right', label: 'Artist and song' },
  { verdict: 'half-right', label: 'Only one of them' },
  { verdict: 'wrong', label: 'Nothing' },
];

/**
 * The additional buttons on the phone of the game leader. Like the remote control of a TV, they
 * move the game on. The game leader also decides here how many points an answer is worth. It always
 * offers only what makes sense at the moment.
 */
@Component({
  selector: 'app-remote-control',
  imports: [Button, ChoiceList],
  templateUrl: './remote-control.html',
  styleUrl: './remote-control.scss',
})
export class RemoteControl {
  /**
   * The latest state of the game.
   */
  readonly snapshot = input.required<GameSnapshot>();

  /**
   * Unique text that identifies the game leader.
   */
  readonly playerId = input.required<string>();

  /**
   * Reports that the answer should be revealed now.
   */
  readonly revealRequested = output<void>();

  /**
   * Hands over what the game leader has decided about an answer.
   */
  readonly judged = output<JudgeMessage>();

  /**
   * Reports that everybody has seen the answer and the game should go on.
   */
  readonly continued = output<void>();

  /**
   * The possible decisions in the form in which they are displayed.
   */
  protected readonly verdictChoices: readonly Choice[] = verdictLabels.map(
    ({ verdict, label }) => ({
      id: verdict,
      label,
      detail: describePoints(pointsPerVerdict[verdict]),
      isAvailable: true,
    }),
  );

  /**
   * The `id` of the player about whose answer the game leader wants to decide again, or `null` if
   * they have not asked for it.
   */
  private readonly reconsideredPlayerId = signal<string | null>(null);

  /**
   * The answer the game leader is asked about. There is only one at a time: the first one without a
   * decision or, if there is none, the last one. It is `undefined` if nobody has answered.
   */
  protected readonly judgedAnswer = computed(() => {
    const answers = this.snapshot().answers.filter(({ canScore }) => canScore);
    return (
      answers.find(({ player }) => player.id === this.reconsideredPlayerId()) ??
      answers.find(({ points }) => points === null) ??
      answers.at(-1)
    );
  });

  /**
   * Whether the game leader has to decide before the game can go on.
   */
  protected readonly isAwaitingVerdict = computed(() =>
    this.snapshot().answers.some(({ points }) => points === null),
  );

  /**
   * Asks for a decision. The game leader may also have answered themselves.
   *
   * @param answer The answer to decide about.
   * @returns For example "What did Ben get right?".
   */
  protected ask({ player }: AnswerSummary): string {
    return `What did ${player.id === this.playerId() ? 'you' : player.name} get right?`;
  }

  /**
   * Describes the decision about an answer.
   *
   * @param answer The answer that was decided about.
   * @returns For example "Ben gets 1 point".
   */
  protected describeReward(answer: AnswerSummary): string {
    return describeReward(answer, this.playerId());
  }

  /**
   * Asks about an answer once more, because the game leader has changed their mind.
   *
   * @param answer The answer to decide about.
   */
  protected reconsider({ player }: AnswerSummary): void {
    this.reconsideredPlayerId.set(player.id);
  }

  /**
   * Passes the decision on.
   *
   * @param answer The answer that was decided about.
   * @param verdict The `id` of the selected choice.
   */
  protected judge({ player }: AnswerSummary, verdict: string): void {
    if (isVerdict(verdict)) {
      this.judged.emit({ type: 'judge', playerId: player.id, verdict });
      this.reconsideredPlayerId.set(null);
    }
  }
}
