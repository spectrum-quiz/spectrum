import { Verdict, isVerdict } from '../quiz/verdict';

/**
 * Longest name of a player or a team that fits on the screens, counted in characters.
 */
export const maximumNameLength = 20;

/**
 * Sent once by a phone right after it has reached the room, to introduce its owner.
 */
export interface JoinMessage {
  /**
   * Marks this message as an introduction.
   */
  readonly type: 'join';

  /**
   * Unique text that identifies the player. It stays the same when the phone has to connect again.
   */
  readonly playerId: string;

  /**
   * Name the player typed in.
   */
  readonly name: string;
}

/**
 * Sent when a player taps on a team to join it.
 */
export interface ChooseTeamMessage {
  /**
   * Marks this message as the choice of a team.
   */
  readonly type: 'choose-team';

  /**
   * Unique text that identifies the chosen team.
   */
  readonly teamId: string;
}

/**
 * Sent when a player taps on a category to choose it.
 */
export interface ChooseCategoryMessage {
  /**
   * Marks this message as the choice of a category.
   */
  readonly type: 'choose-category';

  /**
   * Name of the chosen category.
   */
  readonly category: string;
}

/**
 * Sent when a player presses the buzzer.
 */
export interface BuzzMessage {
  /**
   * Marks this message as a press of the buzzer.
   */
  readonly type: 'buzz';
}

/**
 * Sent when a player thinks that somebody else is answering wrongly and wants to answer instead. It
 * is not the same as a {@link BuzzMessage}, so that nobody steals by accident if they press the
 * buzzer a moment too late.
 */
export interface StealMessage {
  /**
   * Marks this message as the wish to steal the answer.
   */
  readonly type: 'steal';
}

/**
 * Sent when the game leader wants everybody to see the answer now, for example because nobody knows
 * the song.
 */
export interface RevealMessage {
  /**
   * Marks this message as the wish to reveal the answer.
   */
  readonly type: 'reveal';
}

/**
 * Sent when the game leader has decided how good the answer of a player was.
 */
export interface JudgeMessage {
  /**
   * Marks this message as a decision about an answer.
   */
  readonly type: 'judge';

  /**
   * Unique text that identifies the player who has answered.
   */
  readonly playerId: string;

  /**
   * How good the answer was.
   */
  readonly verdict: Verdict;
}

/**
 * Sent when everybody has seen the revealed answer and the game leader wants to go on.
 */
export interface ContinueMessage {
  /**
   * Marks this message as the wish to continue.
   */
  readonly type: 'continue';
}

/**
 * Everything that only the phone of the game leader may say.
 */
export type LeaderMessage = RevealMessage | JudgeMessage | ContinueMessage;

/**
 * Everything a phone can say to the host screen.
 */
export type PlayerMessage =
  | JoinMessage
  | ChooseTeamMessage
  | ChooseCategoryMessage
  | BuzzMessage
  | StealMessage
  | LeaderMessage;

/**
 * Checks whether something received over the internet is a message this app understands.
 *
 * Anybody who knows the room code could send arbitrary data, so nothing is trusted before it was
 * checked here.
 *
 * @param data Whatever was received.
 * @returns The checked message with a tidied player name, or `null` if the data makes no sense.
 */
export function readPlayerMessage(data: unknown): PlayerMessage | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }

  const { type, playerId, name, teamId, category, verdict } = data as Readonly<
    Record<string, unknown>
  >;
  switch (type) {
    case 'join': {
      if (typeof playerId !== 'string' || !playerId || typeof name !== 'string') {
        return null;
      }
      const tidyName = name.trim().slice(0, maximumNameLength);
      return tidyName ? { type, playerId, name: tidyName } : null;
    }
    case 'choose-team':
      return typeof teamId === 'string' ? { type, teamId } : null;
    case 'choose-category':
      return typeof category === 'string' ? { type, category } : null;
    case 'judge':
      return typeof playerId === 'string' && isVerdict(verdict)
        ? { type, playerId, verdict }
        : null;
    case 'buzz':
    case 'steal':
    case 'reveal':
    case 'continue':
      return { type };
    default:
      return null;
  }
}
