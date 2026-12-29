import { TestBed } from '@angular/core/testing';
import { OnlineCount } from './online-count';

describe('OnlineCount', () => {
  it('says how many players are connected', () => {
    const fixture = TestBed.createComponent(OnlineCount);
    const readText = (count: number) => {
      fixture.componentRef.setInput('count', count);
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent?.trim().replace(/\s+/g, ' ');
    };
    expect(readText(1)).toBe('1 player online');
    expect(readText(4)).toBe('4 players online');
  });
});
