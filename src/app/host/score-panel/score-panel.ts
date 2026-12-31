import { Component, computed, input } from '@angular/core';
import { Scoreboard } from '../../quiz/scoreboard';
import { Ranking } from '../../ui/ranking/ranking';
import { LeaderPicker } from '../leader-picker/leader-picker';

/**
 * The largest number of teams and players taken together that fits on the screen in the default
 * size.
 */
const largestDefaultCount = 9;

/**
 * The largest number of teams and players taken together that fits on the screen in the small size.
 */
const largestSmallCount = 12;

/**
 * The part of the host screen that shows who has how many points. It stays visible during the whole
 * game. It also says who the game leader is, because this person gives the points.
 */
@Component({
  selector: 'app-score-panel',
  imports: [LeaderPicker, Ranking],
  templateUrl: './score-panel.html',
  styleUrl: './score-panel.scss',
})
export class ScorePanel {
  /**
   * The points to show.
   */
  readonly scoreboard = input.required<Scoreboard>();

  /**
   * How large the names and points are. The more there are, the smaller they get, so that nobody
   * has to scroll on the host screen.
   */
  protected readonly size = computed(() => {
    const { teamRanking, playerRanking } = this.scoreboard();
    const count = teamRanking().length + playerRanking().length;
    if (count <= largestDefaultCount) {
      return 'default';
    }
    return count <= largestSmallCount ? 'small' : 'tiny';
  });
}
