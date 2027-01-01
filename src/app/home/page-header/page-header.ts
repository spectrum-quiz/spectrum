import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Logo } from '../../ui/logo/logo';

/**
 * The top of all pages that are not part of a game: the logo, which leads to the start page, and a
 * small menu with the pages that explain something. The current page is highlighted in the menu.
 */
@Component({
  selector: 'app-page-header',
  imports: [Logo, RouterLink, RouterLinkActive],
  templateUrl: './page-header.html',
  styleUrl: './page-header.scss',
})
export class PageHeader {
  /**
   * The links in the menu, from left to right.
   */
  protected readonly links = [
    { address: '/how-to-play', label: 'How to play' },
    { address: '/create-songbook', label: 'Songbooks' },
    { address: '/privacy', label: 'Privacy' },
  ];
}
