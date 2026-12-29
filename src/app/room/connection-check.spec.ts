import { TestBed } from '@angular/core/testing';
import { ConnectionCheck } from './connection-check';

describe('ConnectionCheck', () => {
  afterEach(() => vi.unstubAllGlobals());

  /**
   * Runs the check in a pretended browser that reports certain addresses, and returns the result.
   */
  function checkBrowser(...candidates: ({ candidate: string } | null)[]): boolean {
    vi.stubGlobal(
      'RTCPeerConnection',
      class extends EventTarget {
        createDataChannel = vi.fn();
        close = vi.fn();
        setLocalDescription = () => {
          for (const candidate of candidates) {
            this.dispatchEvent(Object.assign(new Event('icecandidate'), { candidate }));
          }
          return Promise.resolve();
        };
      },
    );
    return TestBed.inject(ConnectionCheck).isBlocked();
  }

  it('accepts a browser that hands out an address', () => {
    expect(checkBrowser({ candidate: 'candidate:1 1 udp 1 abc.local 5000 typ host' })).toBe(false);
  });

  it('notices a browser that keeps its address secret', () => {
    expect(checkBrowser({ candidate: '' }, null)).toBe(true);
  });

  it('notices a browser that does not know direct connections at all', () => {
    vi.stubGlobal('RTCPeerConnection', undefined);
    expect(TestBed.inject(ConnectionCheck).isBlocked()).toBe(true);
  });
});
