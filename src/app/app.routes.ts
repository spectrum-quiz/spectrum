import { Routes } from '@angular/router';

/**
 * Connects the addresses of the app with its pages. Each page is only downloaded when somebody
 * opens it, so phones do not have to load the parts that are made for the host screen.
 */
export const routes: Routes = [
  {
    path: '',
    title: 'Spectrum',
    loadComponent: () => import('./home/home').then((module) => module.Home),
  },
  {
    path: 'host',
    title: 'Host a game · Spectrum',
    loadComponent: () => import('./host/host-page/host-page').then((module) => module.HostPage),
  },
  {
    path: 'join',
    title: 'Join a game · Spectrum',
    loadComponent: () =>
      import('./player/player-page/player-page').then((module) => module.PlayerPage),
  },
  {
    path: 'showcase',
    title: 'Component showcase · Spectrum',
    loadComponent: () => import('./showcase/showcase').then((module) => module.Showcase),
  },
  { path: '**', redirectTo: '' },
];
