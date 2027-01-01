import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { CategoryPicker } from '../../quiz/category-picker/category-picker';
import { describePoints } from '../../quiz/describe-points';
import { GameSnapshot, PlayerSummary } from '../../room/game-snapshot';
import { JudgeMessage } from '../../room/player-message';
import { Buzzer } from '../../ui/buzzer/buzzer';
import { Choice, ChoiceList } from '../../ui/choice-list/choice-list';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';
import { describeReward } from '../describe-reward';
import { RemoteControl } from '../remote-control/remote-control';

/**
 * The device a player holds in their hand during the game. It always offers exactly what the player
 * can do at the moment: choose a team, wait, choose a category or press the buzzer. The game leader
 * additionally gets a remote control.
 */
@Component({
  selector: 'app-handset',
  imports: [Buzzer, CategoryPicker, ChoiceList, CountdownRing, NgTemplateOutlet, RemoteControl],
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
   * Reports that the player wants to steal the answer from the one who is answering.
   */
  readonly stolen = output<void>();

  /**
   * Hands over the `id` of the team the player has chosen.
   */
  readonly teamChosen = output<string>();

  /**
   * Hands over the name of the category the player has chosen.
   */
  readonly categoryChosen = output<string>();

  /**
   * Reports that the game leader wants everybody to see the answer now.
   */
  readonly revealRequested = output<void>();

  /**
   * Hands over what the game leader has decided about an answer.
   */
  readonly judged = output<JudgeMessage>();

  /**
   * Reports that the game leader wants to go on after the answer was revealed.
   */
  readonly continued = output<void>();

  /**
   * Whether this player has the turn and chooses the next category.
   */
  protected readonly hasTurn = computed(
    () => this.snapshot().currentPlayer?.id === this.playerId(),
  );

  /**
   * Whether this player leads the game.
   */
  protected readonly isLeader = computed(() => this.snapshot().leader?.id === this.playerId());

  /**
   * What the host screen knows about this player. It is `undefined` for a moment after the player
   * has joined, until the host screen has added them to the game.
   */
  private readonly self = computed(() =>
    this.snapshot().players.find(({ id }) => id === this.playerId()),
  );

  /**
   * The team of this player. It is `undefined` if they play alone or have not chosen a team yet.
   */
  protected readonly team = computed(() =>
    this.snapshot().teams.find(({ id }) => id === this.self()?.teamId),
  );

  /**
   * Whether the player has to choose a team before they can take part. This can also happen in the
   * middle of a game, when somebody arrives late.
   */
  protected readonly needsTeam = computed(() => {
    const { phase, teams } = this.snapshot();
    return phase !== 'finished' && teams.length > 0 && this.self()?.teamId === null;
  });

  /**
   * The teams in the form in which they are displayed, together with the names of their members.
   */
  protected readonly teamChoices = computed<readonly Choice[]>(() => {
    const { teams, players } = this.snapshot();
    return teams.map(({ id, name }) => {
      const members = players.filter(({ teamId }) => teamId === id);
      return {
        id,
        label: name,
        detail: this.listNames(members) || 'Nobody yet',
        isAvailable: true,
      };
    });
  });

  /**
   * The names of the other members of the team in one text, for example "Ben and Cleo". Empty if
   * there are none.
   */
  protected readonly teammates = computed(() => {
    const team = this.team();
    const members = this.snapshot().players.filter(({ teamId }) => team && teamId === team.id);
    return this.listNames(members.filter(({ id }) => id !== this.playerId()));
  });

  /**
   * Whether somebody else from this player's team has the turn, so that this player may help.
   */
  protected readonly canHelp = computed(() => {
    const team = this.team();
    return !this.hasTurn() && !!team && this.snapshot().currentPlayer?.teamId === team.id;
  });

  /**
   * The player who has to say the answer. It is `undefined` if nobody has pressed the buzzer yet.
   */
  private readonly answeringPlayer = computed(() => this.snapshot().answers.at(-1)?.player);

  /**
   * Whether this player has to say the answer.
   */
  protected readonly isAnswering = computed(() => this.answeringPlayer()?.id === this.playerId());

  /**
   * Whether this player may steal the answer right now.
   */
  protected readonly canSteal = computed(() =>
    this.snapshot().possibleThieves.includes(this.playerId()),
  );

  /**
   * Short instruction above the buzzer.
   */
  protected readonly buzzerHint = computed(() => {
    const { phase, answers } = this.snapshot();
    if (phase === 'cueing') {
      return 'Get ready…';
    }
    if (phase === 'answering') {
      const isStolen = answers.length > 1;
      return `${this.answeringPlayer()?.name} ${isStolen ? 'steals!' : 'is answering'}`;
    }
    return 'Do you know the song?';
  });

  /**
   * All points of this player in words, for example "5 points".
   */
  protected readonly points = computed(() => describePoints(this.self()?.points ?? 0));

  /**
   * Tells the player how many points every answer was worth, and which one the game leader is
   * deciding about. Empty if nobody has answered.
   */
  protected readonly verdictHints = computed<readonly string[]>(() => {
    const { answers, leader } = this.snapshot();
    const hints = answers
      .filter(({ points }) => points !== null)
      .map((answer) => `${describeReward(answer, this.playerId())}.`);
    const nextAnswer = answers.find(({ points }) => points === null);
    if (nextAnswer) {
      const { id, name } = nextAnswer.player;
      const othersGet = id === leader?.id ? 'they get' : `${name} gets`;
      const subject = id === this.playerId() ? 'you get' : othersGet;
      hints.push(`${leader?.name} decides how many points ${subject}.`);
    }
    return hints;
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

  /**
   * Writes the names of several players in one text.
   *
   * @param players The players to list.
   * @returns For example "Anna, Ben, and Cleo". Empty if there are no players.
   */
  private listNames(players: readonly PlayerSummary[]): string {
    return new Intl.ListFormat('en').format(players.map(({ name }) => name));
  }
}
