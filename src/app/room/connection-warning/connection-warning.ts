import { Component, inject } from '@angular/core';
import { Notice } from '../../ui/notice/notice';
import { ConnectionCheck } from '../connection-check';

/**
 * Warns people if the game cannot work in their browser and tells them what to do. It is invisible
 * as long as everything is fine.
 */
@Component({
  selector: 'app-connection-warning',
  host: { '[class.hidden]': '!check.isBlocked()' },
  imports: [Notice],
  templateUrl: './connection-warning.html',
  styleUrl: './connection-warning.scss',
})
export class ConnectionWarning {
  /**
   * Knows whether this browser is able to talk directly to other devices.
   */
  protected readonly check = inject(ConnectionCheck);
}
