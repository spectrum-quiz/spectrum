import { Component, computed, input, output } from '@angular/core';
import { CategoryPicker } from '../../quiz/category-picker/category-picker';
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
   * Whether this player has the turn. They choose the category and start the next song.
   */
  protected readonly hasTurn = computed(
    () => this.snapshot().currentPlayer?.id === this.playerId(),
  );

  /**
   * The team of this player, or `null` if they play alone.
   */
  protected readonly team = computed(
    () => this.snapshot().players.find(({ id }) => id === this.playerId())?.team ?? null,
  );

  /**
   * The names of the other members of the team in one text, for example "Ben and Cleo". Empty if
   * there are none.
   */
  protected readonly teammates = computed(() => {
    const names = this.snapshot()
      .players.filter(({ id, team }) => team && team === this.team() && id !== this.playerId())
      .map(({ name }) => name);
    return new Intl.ListFormat('en').format(names);
  });

  /**
   * Whether somebody else from this player's team has the turn, so that this player may help.
   */
  protected readonly canHelp = computed(
    () =>
      !this.hasTurn() &&
      this.team() !== null &&
      this.snapshot().currentPlayer?.team === this.team(),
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
   * Tells the player what happens after the revealed song.
   */
  protected readonly nextStepHint = computed(() => {
    const { nextStep, currentPlayer } = this.snapshot();
    switch (nextStep) {
      case 'song':
        return 'Another song from this category follows.';
      case 'category':
        return this.hasTurn()
          ? 'You choose the next category.'
          : `${currentPlayer?.name} chooses the next category.`;
      case 'end':
        return 'That was the last round.';
    }
  });
}
