import { Component, computed, input, output } from '@angular/core';
import { CategoryPicker } from '../../quiz/category-picker/category-picker';
import { answerSeconds } from '../../quiz/quiz';
import { GameSnapshot } from '../../room/game-snapshot';
import { Button } from '../../ui/button/button';
import { Buzzer } from '../../ui/buzzer/buzzer';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';

/**
 * The device a player holds in their hand during the game. It always offers exactly what the player
 * can do at the moment: wait, choose a category, press the buzzer or continue.
 */
@Component({
  selector: 'app-handset',
  imports: [Button, Buzzer, CategoryPicker, CountdownRing],
  templateUrl: './handset.html',
  styleUrl: './handset.scss',
})
export class Handset {
  /**
   * The latest state of the game.
   */
  readonly snapshot = input.required<GameSnapshot>();

  /**
   * Unique text that identifies the player who holds this device.
   */
  readonly playerId = input.required<string>();

  /**
   * Reports that the player pressed the buzzer.
   */
  readonly buzzed = output<void>();

  /**
   * Hands over the name of the category the player has chosen.
   */
  readonly categoryChosen = output<string>();

  /**
   * Reports that the player wants to start the next round.
   */
  readonly continued = output<void>();

  /**
   * Whether it is up to this player to choose the next category.
   */
  protected readonly hasTurn = computed(
    () => this.snapshot().currentPlayer?.id === this.playerId(),
  );

  /**
   * Whether this player pressed the buzzer first and has to answer now.
   */
  protected readonly isAnswering = computed(
    () => this.snapshot().answeringPlayer?.id === this.playerId(),
  );

  /**
   * Short instruction above the buzzer.
   */
  protected readonly buzzerHint = computed(() => {
    const { phase, answeringPlayer } = this.snapshot();
    if (phase === 'cueing') {
      return 'Get ready…';
    }
    if (phase === 'answering') {
      return `${answeringPlayer?.name} is answering`;
    }
    return 'Do you know the song?';
  });

  /**
   * Number of seconds a player has to answer. The countdown ring is completely filled at this
   * value.
   */
  protected readonly answerSeconds = answerSeconds;
}
