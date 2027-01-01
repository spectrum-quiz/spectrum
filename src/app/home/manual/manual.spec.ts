import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Manual } from './manual';
import { manualChapters } from './manual-chapters';

describe('Manual', () => {
  it('contains a section for every chapter', async () => {
    TestBed.configureTestingModule({ imports: [Manual], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Manual);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    for (const { id, title } of manualChapters) {
      expect(page.querySelector(`#${id} h2`)?.textContent).toContain(title);
    }
  });
});
