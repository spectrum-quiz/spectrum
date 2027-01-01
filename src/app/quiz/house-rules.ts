/**
 * The rules the group agrees on before a game starts. They stay the same until the game is over.
 */
export interface HouseRules {
  /**
   * How many rounds are played at most. In every round, one player chooses a category. The game
   * ends earlier if there are no songs left.
   */
  readonly rounds: number;

  /**
   * How many songs are played in a row before the next player chooses a category. The next player
   * gets to choose earlier if the category does not have that many songs left.
   */
  readonly songsPerCategory: number;

  /**
   * Number of seconds a player has to say the answer after pressing the buzzer.
   */
  readonly answerSeconds: number;

  /**
   * Whether other players may steal the answer from the one who has pressed the buzzer.
   */
  readonly isStealingAllowed: boolean;
}
