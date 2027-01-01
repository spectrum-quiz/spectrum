import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../ui/logo/logo';
import { NetworkHint } from './network-hint/network-hint';
import { StartLinks } from './start-links/start-links';
import { TableOfContents } from './table-of-contents/table-of-contents';

/**
 * The first page people see. It asks whether this device is the host screen or the phone of a
 * player, and leads newcomers to the manual.
 */
@Component({
  selector: 'app-home',
  imports: [Logo, NetworkHint, RouterLink, StartLinks, TableOfContents],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
