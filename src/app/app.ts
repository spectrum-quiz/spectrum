import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * The outermost frame of the app. It only contains the page that belongs to the current address.
 */
@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
