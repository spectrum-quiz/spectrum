import {
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { CategoryPicker } from '../../quiz/category-picker/category-picker';
import { describePoints } from '../../quiz/describe-points';
import { Player } from '../../quiz/player';
import { Quiz } from '../../quiz/quiz';
import { pointsPerVerdict } from '../../quiz/verdict';
import { Burst } from '../../ui/burst/burst';
import { Button } from '../../ui/button/button';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';
import { Curtain } from '../../ui/curtain/curtain';
import { Equalizer } from '../../ui/equalizer/equalizer';
import { Notice } from '../../ui/notice/notice';
import { AnswerReveal } from '../answer-reveal/answer-reveal';
import { Jukebox } from '../jukebox/jukebox';

/**
 * Everything that happens on the TV while a game is running: choosing a category, listening to the
 * music, answering, revealing the song and, in the end, announcing the winner.
 *
 * The stage shows what the quiz says and operates the jukebox accordingly. It does not know any
 * rules.
 */
@Component({
  selector: 'app-stage',
  imports: [
    AnswerReveal,
    Burst,
    Button,
    CategoryPicker,
    CountdownRing,
    Curtain,
    Equalizer,
    Jukebox,
    Notice,
  ],
  templateUrl: './stage.html',
  styleUrl: './stage.scss',
})
export class Stage {
  /**
   * The game to show.
   */
  readonly quiz = input.required<Quiz>();

  /**
   * Reports that the game is over and the host wants to return to the waiting area.
   */
  readonly closed = output<void>();

  /**
   * Plays the music.
   */
  protected readonly jukebox = viewChild.required(Jukebox);

  /**
   * One sentence that explains why the last song could not be played. It is displayed until the
   * next song is revealed. Empty if there was no problem.
   */
  protected readonly problem = signal('');

  /**
   * Whether a song has been drawn. The video is only visible in this case.
   */
  protected readonly isRoundRunning = computed(() => {
    const phase = this.quiz().phase();
    return phase !== 'choosing' && phase !== 'finished';
  });

  /**
   * Tells everybody how many points the answer was worth. Empty if nobody has answered.
   */
  protected readonly verdictHint = computed(() => {
    const player = this.quiz().answeringPlayer();
    const verdict = this.quiz().verdict();
    if (!player) {
      return '';
    }
    return verdict
      ? `${player.name()} gets ${describePoints(pointsPerVerdict[verdict])}`
      : `The game leader decides how many points ${player.name()} gets`;
  });

  /**
   * The names of everybody who has won, for example "Anna and Ben". Empty if nobody has any points.
   */
  protected readonly winnerNames = computed(() =>
    new Intl.ListFormat('en').format(
      this.quiz()
        .scoreboard.winners()
        .map(({ name }) => name),
    ),
  );

  /**
   * Puts a number of points into words.
   */
  protected readonly describePoints = describePoints;

  /**
   * Tells everybody what happens after the revealed song.
   */
  protected readonly nextStepHint = computed(() => {
    const quiz = this.quiz();
    switch (quiz.nextStep()) {
      case 'song':
        return `Next: song ${quiz.songNumber() + 1} of ${quiz.songCount()}`;
      case 'category':
        return `${this.describe(quiz.currentPlayer())} chooses the next category`;
      case 'end':
        return 'That was the last round';
    }
  });

  /**
   * Makes the jukebox follow the quiz. A new song has to be inserted even if the step stays the
   * same, because a broken song is replaced by another one right away.
   */
  constructor() {
    effect(() => {
      const quiz = this.quiz();
      const jukebox = this.jukebox();
      // Reading both values makes Angular run this again whenever one of them changes.
      quiz.phase();
      quiz.song();
      untracked(() => this.operateJukebox(quiz, jukebox));
    });
  }

  /**
   * Describes a player in a way that also tells who they play for.
   *
   * @param player The player, if there is one.
   * @returns For example "Anna (Team A)", or just "Anna" if there are no teams.
   */
  private describe(player: Player | null): string {
    const team = player?.team();
    return `${player?.name()}${team ? ` (${team.name()})` : ''}`;
  }

  /**
   * Moves on when a song cannot be played and explains what happened. Once the answer is revealed,
   * the game goes on without the music.
   *
   * @param explanation One sentence that describes the problem.
   */
  protected handleBrokenSong(explanation: string): void {
    if (this.quiz().phase() !== 'revealed') {
      this.quiz().skipSong();
      this.problem.set(explanation);
    }
  }

  /**
   * Presses the right button on the jukebox after the quiz has moved on to another step.
   *
   * @param quiz The game that is being shown.
   * @param jukebox Plays the music.
   */
  private operateJukebox(quiz: Quiz, jukebox: Jukebox): void {
    const song = quiz.song();
    switch (quiz.phase()) {
      case 'cueing':
        if (song) {
          void jukebox.insert(song);
        }
        break;
      case 'revealed':
        this.problem.set('');
        if (song && !jukebox.holds(song)) {
          // The page was reloaded while the answer was visible, so the jukebox is still empty.
          void jukebox.insert(song);
        } else {
          jukebox.play();
        }
        break;
      case 'answering':
      case 'choosing':
      case 'finished':
        jukebox.pause();
        break;
    }
  }
}
