import { Component, input } from '@angular/core';
import { Tag } from '../../ui/tag/tag';

/**
 * Shows how many players are connected to the host screen right now, for example "4 online".
 * Players whose phones have lost the connection do not count until they are back.
 */
@Component({
  selector: 'app-online-count',
  imports: [Tag],
  templateUrl: './online-count.html',
})
export class OnlineCount {
  /**
   * The number of connected players.
   */
  readonly count = input.required<number>();
}
