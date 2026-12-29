import { Component, computed, effect, signal } from '@angular/core';
import { Button } from '../ui/button/button';
import { Dialog } from '../ui/dialog/dialog';
import { Field } from '../ui/field/field';
import { Notice } from '../ui/notice/notice';
import { Panel } from '../ui/panel/panel';
import { Progress } from '../ui/progress/progress';
import { Select } from '../ui/select/select';
import { Slider } from '../ui/slider/slider';
import { Switch } from '../ui/switch/switch';
import { Tag } from '../ui/tag/tag';
import { Waveform } from '../ui/waveform/waveform';

const initialDuration = 30;
const initialPosition = 8;
const initialSessionCode = 'SP42';
const ready = {
  heading: 'Buzzer ready',
  message: 'Test the buzzer to see how the host gets notified.',
  tone: 'success',
} as const;

@Component({
  imports: [Button, Dialog, Field, Notice, Panel, Progress, Select, Slider, Switch, Tag, Waveform],
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
})
export class Showcase {
  protected readonly duration = signal(initialDuration);
  protected readonly position = signal(initialPosition);
  protected readonly playing = signal(false);
  protected readonly pauseOnBuzz = signal(true);
  protected readonly difficulty = signal('Standard');
  protected readonly sessionCode = signal(initialSessionCode);
  protected readonly selectedGenres = signal<string[]>(['Rock']);
  protected readonly feedback = signal<{
    heading: string;
    message: string;
    tone: 'success' | 'warning';
  }>(ready);
  protected readonly played = computed(() => (this.position() / this.duration()) * 100);

  protected readonly genres = ['Rock', 'Pop', 'Hip-hop', 'Electronic'];
  protected readonly difficulties = ['Easy', 'Standard', 'Hard'];
  protected readonly waveform = [
    14, 21, 33, 22, 38, 51, 24, 46, 65, 92, 56, 32, 54, 74, 97, 63, 42, 69, 86, 51, 27, 38, 57, 78,
    51, 33, 19, 34, 65, 91, 71, 41, 66, 85, 93, 52, 33, 57, 72, 36, 24, 41, 55, 33, 25, 16, 25, 14,
  ];
  protected readonly palette = [
    { name: 'Papaya', token: '--color-primary', className: 'bg-primary' },
    { name: 'Secondary', token: '--color-secondary', className: 'bg-secondary' },
    { name: 'Canvas', token: '--color-canvas', className: 'bg-canvas' },
    { name: 'Surface', token: '--color-surface', className: 'bg-surface' },
    { name: 'Success', token: '--color-success', className: 'bg-success' },
    { name: 'Warning', token: '--color-warning', className: 'bg-warning' },
  ];

  constructor() {
    effect((onCleanup) => {
      if (!this.playing()) return;

      const timer = setInterval(() => this.seek(this.position() + 1), 1000);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected timestamp(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
  }

  protected seek(seconds: number): void {
    const nextPosition = Math.min(seconds, this.duration());
    this.position.set(nextPosition);
    if (nextPosition === this.duration()) this.playing.set(false);
  }

  protected setDuration(seconds: number): void {
    this.duration.set(seconds);
    this.seek(this.position());
  }

  protected togglePlayback(): void {
    if (!this.playing() && this.position() === this.duration()) this.position.set(0);
    this.playing.update((playing) => !playing);
  }

  protected startPreview(): void {
    this.position.set(0);
    this.playing.set(true);
    this.feedback.set({
      heading: 'Round preview started',
      message: `${this.difficulty()} difficulty, ${this.duration()} seconds per clip.`,
      tone: 'success',
    });
  }

  protected toggleGenre(genre: string): void {
    this.selectedGenres.update((selected) =>
      selected.includes(genre) ? selected.filter((item) => item !== genre) : [...selected, genre],
    );
  }

  protected testBuzzer(): void {
    const shouldPause = this.playing() && this.pauseOnBuzz();
    if (shouldPause) this.playing.set(false);
    this.feedback.set({
      heading: 'Buzz received',
      message: shouldPause ? 'The preview paused.' : 'The sample buzzer reached the host preview.',
      tone: 'warning',
    });
  }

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
