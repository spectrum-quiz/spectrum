import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../ui/logo/logo';

/**
 * The first page people see. It asks whether this device is the host screen or the phone of a
 * player.
 */
@Component({
  selector: 'app-home',
  imports: [Logo, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}
