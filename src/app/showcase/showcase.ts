import { Component, computed, effect, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '../ui/button/button';
import { Buzzer } from '../ui/buzzer/buzzer';
import { ChoiceList } from '../ui/choice-list/choice-list';
import { CountdownRing } from '../ui/countdown-ring/countdown-ring';
import { Curtain } from '../ui/curtain/curtain';
import { Dialog } from '../ui/dialog/dialog';
import { Equalizer } from '../ui/equalizer/equalizer';
import { Field } from '../ui/field/field';
import { JsonText } from '../ui/json-text/json-text';
import { Logo } from '../ui/logo/logo';
import { Notice } from '../ui/notice/notice';
import { Panel } from '../ui/panel/panel';
import { Progress } from '../ui/progress/progress';
import { QrCode } from '../ui/qr-code/qr-code';
import { Ranking } from '../ui/ranking/ranking';
import { Select } from '../ui/select/select';
import { Slider } from '../ui/slider/slider';
import { Switch } from '../ui/switch/switch';
import { Tag } from '../ui/tag/tag';
import { Waveform } from '../ui/waveform/waveform';

/**
 * Length of the sample clip in seconds when the page is opened.
 */
const initialDuration = 30;

/**
 * Second at which the sample clip starts when the page is opened.
 */
const initialPosition = 8;

/**
 * Text in the box for the session code when the page is opened.
 */
const initialSessionCode = 'SP42';

/**
 * Message that is displayed until somebody tries something out.
 */
const ready = {
  heading: 'Buzzer ready',
  message: 'Test the buzzer to see how the host gets notified.',
  tone: 'success',
} as const;

/**
 * A page for developers that shows all reusable building blocks of the user interface in one place.
 * They can be tried out here, but nothing on this page is connected to a real game.
 */
@Component({
  imports: [
    Button,
    Buzzer,
    ChoiceList,
    CountdownRing,
    Curtain,
    Dialog,
    Equalizer,
    Field,
    JsonText,
    Logo,
    Notice,
    Panel,
    Progress,
    QrCode,
    Ranking,
    RouterLink,
    Select,
    Slider,
    Switch,
    Tag,
    Waveform,
  ],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
})
export class Showcase {
  /**
   * Length of the sample clip in seconds.
   */
  protected readonly duration = signal(initialDuration);

  /**
   * How many seconds of the sample clip have been played.
   */
  protected readonly position = signal(initialPosition);

  /**
   * Whether the sample clip is running. There is no sound, only the display moves.
   */
  protected readonly playing = signal(false);

  /**
   * Whether the sample clip pauses when the test buzzer is pressed.
   */
  protected readonly pauseOnBuzz = signal(true);

  /**
   * The selected difficulty.
   */
  protected readonly difficulty = signal('Standard');

  /**
   * The text in the box for the session code.
   */
  protected readonly sessionCode = signal(initialSessionCode);

  /**
   * The genres that are switched on.
   */
  protected readonly selectedGenres = signal<string[]>(['Rock']);

  /**
   * The highlighted box in the sample list of choices.
   */
  protected readonly selectedTeam = signal('red');

  /**
   * The points of everybody in the sample ranking.
   */
  private readonly scores = signal([
    { id: 'anna', name: 'Anna', points: 4 },
    { id: 'ben', name: 'Ben', points: 3 },
    { id: 'cleo', name: 'Cleo', points: 1 },
  ]);

  /**
   * The sample ranking, the best one first.
   */
  protected readonly ranking = computed(() => {
    const sorted = [...this.scores()].sort((one, other) => other.points - one.points);
    return sorted.map((entry) => ({
      ...entry,
      place: sorted.findIndex(({ points }) => points === entry.points) + 1,
    }));
  });

  /**
   * The message that is currently displayed.
   */
  protected readonly feedback = signal<{
    heading: string;
    message: string;
    tone: 'success' | 'warning';
  }>(ready);

  /**
   * How much of the sample clip has been played, in percent.
   */
  protected readonly played = computed(() => (this.position() / this.duration()) * 100);

  /**
   * Whether the sample curtain is open.
   */
  protected readonly curtainOpen = signal(false);

  /**
   * All genres that can be switched on.
   */
  protected readonly genres = ['Rock', 'Pop', 'Hip-hop', 'Electronic'];

  /**
   * The boxes in the sample list of choices. The last one shows how a choice looks that is not
   * available.
   */
  protected readonly teams = [
    { id: 'red', label: 'Red team', detail: 'Anna and Ben', isAvailable: true },
    { id: 'blue', label: 'Blue team', detail: 'Cleo', isAvailable: true },
    { id: 'green', label: 'Green team', detail: 'Full', isAvailable: false },
  ];

  /**
   * The boxes in the sample list of small choices.
   */
  protected readonly categories = [
    { id: 'pop', label: 'Pop', detail: '120 songs', isAvailable: true },
    { id: 'rock', label: 'Rock & Metal', detail: '85 songs', isAvailable: true },
    { id: 'dance', label: 'Dance & Electronic', detail: '90 songs', isAvailable: true },
    { id: 'disco', label: 'Disco', detail: 'Already played', isAvailable: false },
  ];

  /**
   * All difficulties that can be selected.
   */
  protected readonly difficulties = ['Easy', 'Standard', 'Hard'];

  /**
   * Made-up loudness values for the picture of the sample clip.
   */
  protected readonly waveform = [
    14, 21, 33, 22, 38, 51, 24, 46, 65, 92, 56, 32, 54, 74, 97, 63, 42, 69, 86, 51, 27, 38, 57, 78,
    51, 33, 19, 34, 65, 91, 71, 41, 66, 85, 93, 52, 33, 57, 72, 36, 24, 41, 55, 33, 25, 16, 25, 14,
  ];

  /**
   * The most important colors of the app: their name, the CSS variable that contains them and the
   * CSS class that paints a background with them.
   */
  protected readonly palette = [
    { name: 'Papaya', token: '--color-primary', className: 'bg-primary' },
    { name: 'Secondary', token: '--color-secondary', className: 'bg-secondary' },
    { name: 'Canvas', token: '--color-canvas', className: 'bg-canvas' },
    { name: 'Surface', token: '--color-surface', className: 'bg-surface' },
    { name: 'Success', token: '--color-success', className: 'bg-success' },
    { name: 'Warning', token: '--color-warning', className: 'bg-warning' },
    { name: 'Danger', token: '--color-danger', className: 'bg-danger' },
  ];

  /**
   * Moves the sample clip forward by one second every second while it is running.
   */
  constructor() {
    effect((onCleanup) => {
      if (!this.playing()) {
        return;
      }

      const timer = setInterval(() => this.seek(this.position() + 1), 1000);
      onCleanup(() => clearInterval(timer));
    });
  }

  /**
   * Writes a time the way music players do.
   *
   * @param seconds The time in seconds, for example 75.
   * @returns Minutes and seconds, for example "1:15".
   */
  protected timestamp(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }

  /**
   * Jumps to another position of the sample clip and stops it at the end.
   *
   * @param seconds The position to jump to.
   */
  protected seek(seconds: number): void {
    const nextPosition = Math.min(seconds, this.duration());
    this.position.set(nextPosition);
    if (nextPosition === this.duration()) {
      this.playing.set(false);
    }
  }

  /**
   * Changes the length of the sample clip.
   *
   * @param seconds The new length.
   */
  protected setDuration(seconds: number): void {
    this.duration.set(seconds);
    this.seek(this.position());
  }

  /**
   * Starts the sample clip or pauses it. A clip that has reached its end starts from the beginning.
   */
  protected togglePlayback(): void {
    if (!this.playing() && this.position() === this.duration()) {
      this.position.set(0);
    }
    this.playing.update((playing) => !playing);
  }

  /**
   * Starts the sample clip from the beginning and displays the selected settings.
   */
  protected startPreview(): void {
    this.position.set(0);
    this.playing.set(true);
    this.feedback.set({
      heading: 'Round preview started',
      message: `${this.difficulty()} difficulty, ${this.duration()} seconds per clip.`,
      tone: 'success',
    });
  }

  /**
   * Switches a genre on or off.
   *
   * @param genre Name of the genre.
   */
  protected toggleGenre(genre: string): void {
    this.selectedGenres.update((selected) =>
      selected.includes(genre) ? selected.filter((item) => item !== genre) : [...selected, genre],
    );
  }

  /**
   * Gives two points to whoever is last in the sample ranking.
   */
  protected helpLast(): void {
    const last = this.ranking().at(-1);
    this.scores.update((scores) =>
      scores.map((entry) =>
        entry.id === last?.id ? { ...entry, points: entry.points + 2 } : entry,
      ),
    );
  }

  /**
   * Pretends that a player pressed the buzzer.
   */
  protected testBuzzer(): void {
    const shouldPause = this.playing() && this.pauseOnBuzz();
    if (shouldPause) {
      this.playing.set(false);
    }
    this.feedback.set({
      heading: 'Buzz received',
      message: shouldPause ? 'The preview paused.' : 'The sample buzzer reached the host preview.',
      tone: 'warning',
    });
  }

  /**
   * Copies the session code, so that it can be pasted somewhere else. If the browser does not allow
   * this, the code is marked instead and can be copied by hand.
   *
   * @param field The box that contains the session code.
   */
  protected async copyCode(field: Field): Promise<void> {
    const code = field.value().trim().toUpperCase();
    if (!code) {
      field.focus();
      this.feedback.set({
        heading: 'Enter a session code',
        message: 'Add a code to the field before copying it.',
        tone: 'warning',
      });
      return;
    }

    field.value.set(code);
    try {
      await navigator.clipboard.writeText(code);
      this.feedback.set({
        heading: 'Session code copied',
        message: `${code} is ready to share.`,
        tone: 'success',
      });
    } catch {
      field.select();
      this.feedback.set({
        heading: 'Session code selected',
        message: 'Use your device’s copy command to copy it.',
        tone: 'warning',
      });
    }
  }

  /**
   * Sets everything on this page back to how it was in the beginning.
   */
  protected reset(): void {
    this.playing.set(false);
    this.duration.set(initialDuration);
    this.position.set(initialPosition);
    this.pauseOnBuzz.set(true);
    this.difficulty.set('Standard');
    this.sessionCode.set(initialSessionCode);
    this.selectedGenres.set(['Rock']);
    this.feedback.set(ready);
  }
}
