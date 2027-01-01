import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] });
  });

  /**
   * Opens an address of the app and returns the main heading of the page.
   */
  async function readHeading(address: string): Promise<string | null | undefined> {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(address);
    await fixture.whenStable();
    return (fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent;
  }

  it('shows the start page', async () => {
    expect(await readHeading('/')).toContain('Hit the buzzer');
  });

  it('shows the join page', async () => {
    expect(await readHeading('/join')).toContain('Join the game');
  });

  it('shows the manual', async () => {
    expect(await readHeading('/how-to-play')).toContain('How to play');
  });

  it('shows how to make a songbook', async () => {
    expect(await readHeading('/create-songbook')).toContain('Make your own songbook');
  });

  it('shows the privacy page', async () => {
    expect(await readHeading('/privacy')).toContain('Your game stays in the room');
  });

  it('shows the component showcase', async () => {
    expect(await readHeading('/showcase')).toMatch(/Component\s*showcase/);
  });

  it('leads unknown addresses to the start page', async () => {
    expect(await readHeading('/unknown')).toContain('Hit the buzzer');
  });
});
