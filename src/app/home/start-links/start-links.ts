import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * The two large links into the game: one for phones that want to join and one for the host screen.
 */
@Component({
  selector: 'app-start-links',
  imports: [RouterLink],
  templateUrl: './start-links.html',
  styleUrl: './start-links.scss',
})
export class StartLinks {}
