import { DOCUMENT, Injectable, inject } from '@angular/core';

/**
 * Address of the official program from YouTube that lets other websites control a YouTube video.
 */
const apiAddress = 'https://www.youtube.com/iframe_api';

/**
 * The browser window including the special entry YouTube looks for.
 */
type WindowWithYoutube = Window & {
  /**
   * YouTube calls the function with exactly this name as soon as its program is ready.
   */
  onYouTubeIframeAPIReady?: () => void;
};

/**
 * Fetches the program from YouTube that is needed to play and pause videos.
 *
 * It is not part of this app, because YouTube only offers it for download from its own website. It
 * is therefore loaded at the moment the first video is needed.
 */
@Injectable({ providedIn: 'root' })
export class YoutubeApi {
  /**
   * The web page into which the program is loaded.
   */
  private readonly document = inject(DOCUMENT);

  /**
   * The download, or `null` if it has not been started yet or has failed.
   */
  private download: Promise<void> | null = null;

  /**
   * Makes sure that the program is available. It is downloaded only once, no matter how often this
   * method is called.
   *
   * @returns A promise that is fulfilled when the program is ready to be used. It is rejected if
   *   YouTube cannot be reached.
   */
  load(): Promise<void> {
    this.download ??= new Promise<void>((resolve, reject) => {
      const script = this.document.createElement('script');
      (this.document.defaultView as WindowWithYoutube).onYouTubeIframeAPIReady = resolve;
      script.src = apiAddress;
      script.onerror = () => {
        this.download = null;
        script.remove();
        reject(new Error('YouTube could not be reached.'));
      };
      this.document.head.append(script);
    });
    return this.download;
  }
}
