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
import { Quiz, answerSeconds } from '../../quiz/quiz';
import { Button } from '../../ui/button/button';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';
import { Curtain } from '../../ui/curtain/curtain';
import { Equalizer } from '../../ui/equalizer/equalizer';
import { Notice } from '../../ui/notice/notice';
import { AnswerReveal } from '../answer-reveal/answer-reveal';
import { Jukebox } from '../jukebox/jukebox';

/**
 * Everything that happens on the TV while a game is running: choosing a category, listening to the
 * music, answering and revealing the song.
 *
 * The stage shows what the quiz says and operates the jukebox accordingly. It does not know any
 * rules.
 */
@Component({
  selector: 'app-stage',
  imports: [
    AnswerReveal,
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
   * One sentence that explains why the last song could not be played. Empty if there was no
   * problem.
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
   * Number of seconds a player has to answer. The countdown ring is completely filled at this
   * value.
   */
  protected readonly answerSeconds = answerSeconds;

  /**
   * Makes the jukebox follow the quiz.
   */
  constructor() {
    effect(() => {
      const quiz = this.quiz();
      const jukebox = this.jukebox();
      quiz.phase();
      untracked(() => this.operateJukebox(quiz, jukebox));
    });
  }

  /**
   * Starts the round with a category that was chosen directly on the TV instead of on a phone.
   *
   * @param name Name of the category.
   */
  protected chooseCategory(name: string): void {
    this.quiz().chooseCategory(name);
  }

  /**
   * Moves on when a song cannot be played and explains what happened.
   *
   * @param explanation One sentence that describes the problem.
   */
  protected handleBrokenSong(explanation: string): void {
    this.quiz().skipSong();
    this.problem.set(explanation);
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
        this.problem.set('');
        if (song) {
          void jukebox.insert(song);
        }
        break;
      case 'revealed':
        jukebox.play();
        break;
      case 'answering':
      case 'choosing':
      case 'finished':
        jukebox.pause();
        break;
    }
  }
}
