import { Component } from '@angular/core';
import { NetworkHint } from './network-hint/network-hint';
import { PageHeader } from './page-header/page-header';
import { StartLinks } from './start-links/start-links';
import { TableOfContents } from './table-of-contents/table-of-contents';

/**
 * The first page people see. It asks whether this device is the host screen or the phone of a
 * player, and leads newcomers to the manual.
 */
@Component({
  selector: 'app-home',
  imports: [NetworkHint, PageHeader, StartLinks, TableOfContents],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
