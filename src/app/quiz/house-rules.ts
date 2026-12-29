/**
 * The rules the group agrees on before a game starts. They stay the same until the game is over.
 */
export interface HouseRules {
  /**
   * How many songs are played in a row before the next player chooses a category. The next player
   * gets to choose earlier if the category does not have that many songs left.
   */
  readonly songsPerCategory: number;

  /**
   * Number of seconds a player has to say the answer after pressing the buzzer.
   */
  readonly answerSeconds: number;
}
