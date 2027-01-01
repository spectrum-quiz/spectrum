import { TestBed } from '@angular/core/testing';
import { PlayerCircle } from '../../quiz/player-circle';
import { Quiz } from '../../quiz/quiz';
import { Songbook } from '../../songbook/songbook';
import { YoutubeApi } from '../jukebox/youtube-api';
import { Stage } from './stage';

/**
 * The parts of YouTube's settings for a new video player that matter for these tests.
 */
interface PlayerSettings {
  /**
   * The functions YouTube calls when something happens.
   */
  readonly events: Record<string, (event: { data: number }) => void>;
}

describe('Stage', () => {
  const video = {
    loadVideoById: vi.fn(),
    playVideo: vi.fn(),
    pauseVideo: vi.fn(),
    destroy: vi.fn(),
  };
  const PlayerState = { ENDED: 0, PLAYING: 1 };
  let youtubeEvents: PlayerSettings['events'];
  let quiz: Quiz;
  let players: PlayerCircle;
  let songbook: Songbook;
  let element: HTMLElement;
  let render: () => Promise<void>;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubGlobal('YT', {
      PlayerState,
      Player: function (_: HTMLElement, settings: PlayerSettings) {
        youtubeEvents = settings.events;
        queueMicrotask(() => youtubeEvents['onReady']({ data: 0 }));
        return video;
      },
    });
    TestBed.configureTestingModule({
      providers: [{ provide: YoutubeApi, useValue: { load: () => Promise.resolve() } }],
    });

    players = new PlayerCircle();
    players.welcome('1', 'Anna');
    const song = { artist: 'Artist', startAtSeconds: 12, genres: ['Rock'], tags: [] };
    const songs = [
      { ...song, title: 'Song One', youtubeVideoId: 'video-1' },
      { ...song, title: 'Song Two', youtubeVideoId: 'video-2' },
    ];
    songbook = { title: 'Party', songs };
    quiz = Quiz.start(songbook, players, {
      rounds: 5,
      songsPerCategory: 1,
      answerSeconds: 10,
      isStealingAllowed: true,
    });
    await openStage();
  });

  afterEach(() => {
    quiz.stop();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /**
   * Puts the current quiz on a new stage, like after the page was loaded.
   */
  async function openStage(): Promise<void> {
    const fixture = TestBed.createComponent(Stage);
    fixture.componentRef.setInput('quiz', quiz);
    element = fixture.nativeElement as HTMLElement;
    render = async () => {
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
    };
    await render();
  }

  it('plays, pauses and resumes the music at the right moments', async () => {
    quiz.chooseCategory('Rock');
    await render();
    expect(video.loadVideoById).toHaveBeenCalledWith({
      videoId: quiz.song()?.youtubeVideoId,
      startSeconds: 12,
    });
    expect(quiz.phase()).toBe('cueing');

    youtubeEvents['onStateChange']({ data: PlayerState.PLAYING });
    expect(quiz.phase()).toBe('listening');

    video.pauseVideo.mockClear();
    quiz.buzz(players.find('1')!);
    await render();
    expect(video.pauseVideo).toHaveBeenCalledTimes(1);
    expect(element.textContent).toContain('Anna, what is it?');
    expect(element.textContent).not.toContain(quiz.song()?.title);

    quiz.reveal();
    await render();
    expect(video.playVideo).toHaveBeenCalledTimes(1);
    expect(element.querySelector('app-answer-reveal h1')?.textContent).toContain('Song');
  });

  it('shows the categories, but leaves the choice to the player', async () => {
    const buttons = Array.from(element.querySelectorAll('button'), (button) => button.textContent);
    expect(element.textContent).toContain('Rock');
    expect(buttons.join()).not.toContain('Rock');
    expect(element.textContent).toContain('Tap it on your phone.');

    players.find('1')?.leave();
    await render();
    expect(element.textContent).toContain('Your phone is not connected');
  });

  it('reveals the answer when the song is over', async () => {
    quiz.chooseCategory('Rock');
    await render();
    youtubeEvents['onStateChange']({ data: PlayerState.PLAYING });
    youtubeEvents['onStateChange']({ data: PlayerState.ENDED });
    expect(quiz.phase()).toBe('revealed');
  });

  it('tells everybody how many points the answer was worth and announces the winner', async () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('1')!);
    quiz.reveal();
    await render();
    expect(element.textContent).toContain('Continue without points');
    expect(element.textContent).not.toContain('Anna gets');

    quiz.judge(players.find('1')!, 'right');
    await render();
    expect(element.textContent).toContain('Anna gets 2 points');
    expect(element.textContent).not.toContain('Continue without points');

    quiz.continue();
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.reveal();
    quiz.continue();
    await render();
    expect(element.textContent).toMatch(/The winner is\s+Anna\s+2 points/);
  });

  it('says when an answer can be stolen and who has stolen it', async () => {
    // Only the timer of the quiz is fake, because Angular needs the real ones to draw the page.
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    players.welcome('2', 'Ben');
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.buzz(players.find('1')!);
    await render();
    expect(element.textContent).not.toContain('Steal it!');

    vi.advanceTimersByTime(3000);
    await render();
    expect(element.textContent).toContain('Steal it!');

    quiz.steal(players.find('2')!);
    await render();
    expect(element.textContent).not.toContain('Steal it!');
    expect(element.textContent).toContain('Stolen from Anna');

    quiz.reveal();
    quiz.judge(players.find('1')!, 'wrong');
    quiz.judge(players.find('2')!, 'right');
    await render();
    expect(element.textContent).toContain('Anna gets 0 points');
    expect(element.textContent).toContain('Ben gets 2 points');
  });

  it('shows and plays the revealed song again after a reload', async () => {
    quiz.chooseCategory('Rock');
    quiz.startListening();
    quiz.reveal();
    await render();
    quiz = Quiz.resume(structuredClone(quiz.takeNotes()), songbook, players);
    video.loadVideoById.mockClear();
    await openStage();
    expect(video.loadVideoById).toHaveBeenCalledTimes(1);
    expect(element.querySelector('app-answer-reveal h1')?.textContent).toContain('Song');

    youtubeEvents['onError']({ data: 150 });
    await render();
    expect(quiz.phase()).toBe('revealed');
    expect(element.textContent).not.toContain('was skipped');
  });

  it('replaces a broken song and explains why', async () => {
    quiz.chooseCategory('Rock');
    await render();
    youtubeEvents['onError']({ data: 150 });
    await render();
    expect(quiz.phase()).toBe('cueing');
    expect(video.loadVideoById).toHaveBeenCalledTimes(2);
    expect(element.textContent).toContain('may only be watched on YouTube itself');
  });

  it('offers a button if the browser refuses to play music', async () => {
    quiz.chooseCategory('Rock');
    await render();
    youtubeEvents['onAutoplayBlocked']({ data: 0 });
    await render();
    const button = Array.from(element.querySelectorAll('button')).find((candidate) =>
      candidate.textContent?.includes('Start the music'),
    );
    button?.click();
    await render();
    expect(video.playVideo).toHaveBeenCalledTimes(1);
  });
});
