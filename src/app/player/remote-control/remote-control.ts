import { Component, computed, input, output } from '@angular/core';
import { describePoints } from '../../quiz/describe-points';
import { Verdict, isVerdict, pointsPerVerdict } from '../../quiz/verdict';
import { GameSnapshot } from '../../room/game-snapshot';
import { Button } from '../../ui/button/button';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';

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
   * Hands over what the game leader has decided about the answer.
   */
  readonly judged = output<Verdict>();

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
   * Asks for a decision, for example "What did Ben get right?". Empty if nobody has answered. The
   * game leader may also have answered themselves.
   */
  protected readonly question = computed(() => {
    const player = this.snapshot().answeringPlayer;
    if (!player) {
      return '';
    }
    return `What did ${player.id === this.playerId() ? 'you' : player.name} get right?`;
  });

  /**
   * Whether the game leader has to decide before the game can go on.
   */
  protected readonly isAwaitingVerdict = computed(
    () => this.snapshot().answeringPlayer !== null && this.snapshot().verdict === null,
  );

  /**
   * Passes the decision on.
   *
   * @param id The `id` of the selected choice.
   */
  protected judge(id: string): void {
    if (isVerdict(id)) {
      this.judged.emit(id);
    }
  }
}
