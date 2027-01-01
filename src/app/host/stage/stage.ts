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
import { Quiz } from '../../quiz/quiz';
import { pointsPerVerdict } from '../../quiz/verdict';
import { Burst } from '../../ui/burst/burst';
import { Button } from '../../ui/button/button';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';
import { Curtain } from '../../ui/curtain/curtain';
import { Equalizer } from '../../ui/equalizer/equalizer';
import { AnswerReveal } from '../answer-reveal/answer-reveal';
import { Jukebox } from '../jukebox/jukebox';

/**
 * The largest number of letters in the name of a player that is displayed in the largest headlines.
 */
const shortNameLength = 12;

/**
 * Everything that happens on the host screen while a game is running: choosing a category,
 * listening to the music, answering, revealing the song and, in the end, announcing the winner.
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
   * CSS class for the size of the headlines that address a player by name. Long names get a smaller
   * one that also depends on the available width, so that the headline does not need a second line
   * and nobody has to scroll.
   */
  protected readonly headlineSize = computed(() => {
    const player = this.quiz().answeringPlayer() ?? this.quiz().currentPlayer();
    return (player?.name().length ?? 0) > shortNameLength
      ? 'lg:text-[min(2.625rem,5cqw)]'
      : 'lg:text-6xl';
  });

  /**
   * Tells everybody how many points the answer was worth. Empty if nobody has answered or if the
   * game leader has not decided yet.
   */
  protected readonly verdictHint = computed(() => {
    const player = this.quiz().answeringPlayer();
    const verdict = this.quiz().verdict();
    return player && verdict
      ? `${player.name()} gets ${describePoints(pointsPerVerdict[verdict])}`
      : '';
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
   * The text on the button that moves on after the revealed song.
   */
  protected readonly continueLabel = computed(() => {
    if (this.quiz().isAwaitingVerdict()) {
      return 'Continue without points';
    }
    return this.quiz().nextStep() === 'song' ? 'Next song' : 'Continue';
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
