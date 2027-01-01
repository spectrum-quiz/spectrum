import { TestBed } from '@angular/core/testing';
import { ScreenLight } from './screen-light';

describe('ScreenLight', () => {
  const request = vi.fn();
  let lock: { released: boolean; release: () => void };
  let light: ScreenLight;

  beforeEach(() => {
    lock = { released: false, release: () => (lock.released = true) };
    request.mockReset().mockResolvedValue(lock);
    Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
    TestBed.configureTestingModule({ providers: [ScreenLight] });
    light = TestBed.inject(ScreenLight);
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'wakeLock');
  });

  /**
   * Waits until the device has answered.
   */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
  }

  it('asks the device only once as long as the light is on', async () => {
    document.body.click();
    expect(request).not.toHaveBeenCalled();
    light.keepOn();
    document.body.click();
    await settle();
    document.body.click();
    expect(request).toHaveBeenCalledTimes(1);

    light.allowOff();
    expect(lock.released).toBe(true);
  });

  it('asks again after a break', async () => {
    light.keepOn();
    await settle();
    // The device does this on its own when somebody switches to another app.
    lock.released = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('asks again at the next touch if the device has refused', async () => {
    request.mockRejectedValueOnce(new Error('Not without a touch'));
    light.keepOn();
    await settle();
    document.body.click();
    await settle();
    expect(request).toHaveBeenCalledTimes(2);
    light.allowOff();
    expect(lock.released).toBe(true);
  });

  it('switches the light off if it is no longer wanted when the device answers', async () => {
    light.keepOn();
    light.allowOff();
    await settle();
    expect(lock.released).toBe(true);
  });
});
