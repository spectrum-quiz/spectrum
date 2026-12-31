import { Component, DestroyRef, ElementRef, inject, output, signal } from '@angular/core';
import { Song } from '../../songbook/song';
import { YoutubeApi } from './youtube-api';

/**
 * The error numbers YouTube reports for videos that were removed, are private or may only be
 * watched on YouTube itself. The numbers are not reliable enough to tell these reasons apart.
 */
const unavailableVideoErrors = [100, 101, 150];

/**
 * A music box that plays songs from YouTube: insert a song, then play or pause it.
 *
 * It shows the YouTube video of the song and fills the space it is given. Cover it with something
 * else while the players are guessing, because the video gives away the answer.
 */
@Component({
  selector: 'app-jukebox',
  host: { class: '[&_iframe]:size-full' },
  template: '',
  styleUrl: './jukebox.scss',
})
export class Jukebox {
  /**
   * Reports that music can be heard, either because a song has started or because it goes on after
   * a pause.
   */
  readonly started = output<void>();

  /**
   * Reports that a song has been played to its end.
   */
  readonly ended = output<void>();

  /**
   * Reports that a song cannot be played and hands over one sentence that explains why.
   */
  readonly failed = output<string>();

  /**
   * Whether the browser refuses to play music as a changeable value. Only the jukebox may change
   * it.
   */
  private readonly playbackRefused = signal(false);

  /**
   * Whether the browser refuses to play music until somebody clicks on the page. Browsers do this
   * to protect people from websites that suddenly make noise. Offer a button that calls
   * {@link play}.
   */
  readonly isBlocked = this.playbackRefused.asReadonly();

  /**
   * The song that was inserted last, or `null` if the jukebox is still empty.
   */
  private insertedSong: Song | null = null;

  /**
   * Provides the program that controls YouTube videos.
   */
  private readonly youtube = inject(YoutubeApi);

  /**
   * The element on the page that contains this jukebox. The video is placed inside it.
   */
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * The video player from YouTube. It is a promise because it takes a moment until the player is
   * ready.
   */
  private readonly player = this.createPlayer();

  /**
   * Makes sure that the music stops when the jukebox disappears from the screen.
   */
  constructor() {
    inject(DestroyRef).onDestroy(() => this.operate((player) => player.destroy()));
  }

  /**
   * Tells whether a song only has to be played or has to be inserted first.
   *
   * @param song The song to look for.
   * @returns `true` if this song was inserted last.
   */
  holds(song: Song): boolean {
    return this.insertedSong === song;
  }

  /**
   * Inserts a song and starts playing it. A song that is still playing is replaced.
   *
   * @param song The song to play.
   */
  async insert(song: Song): Promise<void> {
    this.playbackRefused.set(false);
    this.insertedSong = song;
    const isInserted = await this.operate((player) =>
      player.loadVideoById({ videoId: song.youtubeVideoId, startSeconds: song.startAtSeconds }),
    );
    if (!isInserted) {
      this.failed.emit('YouTube could not be reached. Reload the page to try again.');
    }
  }

  /**
   * Plays the inserted song from the position where it was paused.
   */
  play(): void {
    void this.operate((player) => player.playVideo());
  }

  /**
   * Pauses the music. The jukebox remembers the position.
   */
  pause(): void {
    void this.operate((player) => player.pauseVideo());
  }

  /**
   * Presses a button on the video player as soon as the player is ready.
   *
   * @param press Does something with the player.
   * @returns Whether it worked. It fails if YouTube cannot be reached.
   */
  private async operate(press: (player: YT.Player) => void): Promise<boolean> {
    const player = await this.player;
    if (player) {
      press(player);
    }
    return player !== null;
  }

  /**
   * Builds a video player without any buttons and places it into the jukebox.
   *
   * @returns The player once it is ready, or `null` if YouTube cannot be reached.
   */
  private async createPlayer(): Promise<YT.Player | null> {
    // YouTube replaces this element with the video, so it must not be managed by Angular.
    const placeholder = document.createElement('div');
    this.host.nativeElement.append(placeholder);
    try {
      await this.youtube.load();
    } catch {
      return null;
    }

    return new Promise((resolve) => {
      const player = new YT.Player(placeholder, {
        playerVars: { controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, playsinline: 1, rel: 0 },
        events: {
          onReady: () => resolve(player),
          onStateChange: ({ data }) => this.handleStateChange(data),
          onError: ({ data }) =>
            this.failed.emit(
              unavailableVideoErrors.includes(data)
                ? 'The video no longer exists or may only be watched on YouTube itself.'
                : 'YouTube could not play the video.',
            ),
          onAutoplayBlocked: () => this.playbackRefused.set(true),
        },
      });
    });
  }

  /**
   * Reports the events other parts of the app are interested in.
   *
   * @param state What the video player is doing now.
   */
  private handleStateChange(state: YT.PlayerState): void {
    if (state === YT.PlayerState.PLAYING) {
      this.playbackRefused.set(false);
      this.started.emit();
    } else if (state === YT.PlayerState.ENDED) {
      this.ended.emit();
    }
  }
}
