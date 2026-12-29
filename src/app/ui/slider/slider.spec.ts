import { TestBed } from '@angular/core/testing';
import { Slider } from './slider';

describe('Slider', () => {
  it('associates the visible label with the range input', () => {
    const fixture = TestBed.createComponent(Slider);
    fixture.componentRef.setInput('label', 'Clip length');
    fixture.componentRef.setInput('value', 30);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const range = element.querySelector<HTMLInputElement>('input[type="range"]');
    expect(range?.labels?.[0]?.textContent).toContain('Clip length');
  });
});
