import { TestBed } from '@angular/core/testing';
import { Buzzer } from './buzzer';

describe('Buzzer', () => {
  /**
   * Creates a buzzer and counts how often it reports a press.
   */
  function createBuzzer() {
    const fixture = TestBed.createComponent(Buzzer);
    const pressed = vi.fn();
    fixture.componentInstance.pressed.subscribe(pressed);
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { fixture, pressed, button };
  }

  it('reacts at the moment it is touched and only once per press', () => {
    const { button, pressed } = createBuzzer();
    button.dispatchEvent(new Event('pointerdown'));
    expect(pressed).toHaveBeenCalledTimes(1);
    button.dispatchEvent(new MouseEvent('click', { detail: 1 }));
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it('can be pressed with the keyboard', () => {
    const { button, pressed } = createBuzzer();
    button.dispatchEvent(new MouseEvent('click', { detail: 0 }));
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it('can be switched off', () => {
    const { fixture, button } = createBuzzer();
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });
});
