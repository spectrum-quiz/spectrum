import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withHashLocation,
  withInMemoryScrolling,
} from '@angular/router';
import { routes } from './app.routes';

/**
 * Basic settings of the whole app.
 *
 * Page addresses contain a hash sign, for example `/#/join`. GitHub Pages only knows the start page
 * and would answer all other addresses with "not found". Everything behind the hash sign is not
 * sent to GitHub at all, but evaluated by the app itself.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withHashLocation(),
      withComponentInputBinding(),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
  ],
};
