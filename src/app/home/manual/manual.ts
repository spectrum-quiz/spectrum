import { Component } from '@angular/core';
import { secondsBeforeStealing } from '../../quiz/quiz';
import { pointsPerVerdict } from '../../quiz/verdict';
import { Button } from '../../ui/button/button';
import { Buzzer } from '../../ui/buzzer/buzzer';
import { CountdownRing } from '../../ui/countdown-ring/countdown-ring';
import { Equalizer } from '../../ui/equalizer/equalizer';
import { Panel } from '../../ui/panel/panel';
import { ManualStep } from '../manual-step/manual-step';
import { NetworkHint } from '../network-hint/network-hint';
import { PageHeader } from '../page-header/page-header';
import { StartLinks } from '../start-links/start-links';
import { TableOfContents } from '../table-of-contents/table-of-contents';

/**
 * The page "How to play". It explains the game to people who have never played it, from opening the
 * host screen to what helps if something does not work.
 */
@Component({
  selector: 'app-manual',
  imports: [
    Button,
    Buzzer,
    CountdownRing,
    Equalizer,
    ManualStep,
    NetworkHint,
    PageHeader,
    Panel,
    StartLinks,
    TableOfContents,
  ],
  templateUrl: './manual.html',
  styleUrl: './manual.scss',
})
export class Manual {
  /**
   * How many points an answer is worth, and what the player has to know for it.
   */
  protected readonly rewards = [
    { points: pointsPerVerdict.right, condition: 'Artist and song' },
    { points: pointsPerVerdict['half-right'], condition: 'Only one of them' },
    { points: pointsPerVerdict.wrong, condition: 'Neither of them' },
  ];

  /**
   * How many seconds a player can answer before others may steal the answer.
   */
  protected readonly secondsBeforeStealing = secondsBeforeStealing;

  /**
   * Questions that come up during a game, with their answers.
   */
  protected readonly questions = [
    {
      question: 'A phone cannot join?',
      answer:
        'Connect it to the same Wi-Fi as the host screen and switch off mobile data. Networks for guests or companies often keep devices apart. If you host on a phone or a tablet, keep it unlocked and this website open.',
    },
    {
      question: 'Lost the connection?',
      answer:
        'Open the page again and join with the same name. You keep your points, your team and your turn, even on another phone.',
    },
    {
      question: 'Somebody arrives late?',
      answer:
        'Select the room code in the top right corner of the host screen. It shows the QR code again.',
    },
    {
      question: 'Nobody knows the song?',
      answer: 'The game leader selects “Nobody knows? Reveal it”, and the game goes on.',
    },
    {
      question: 'A category is greyed out?',
      answer:
        'Every category can be chosen only once. When all of them have been played, they can all be chosen again.',
    },
    {
      question: 'Want to play with other songs?',
      answer:
        'Select “Change” next to the songbook before the game starts. You can play with instrumentals or open your own songbook. “Songbooks” in the menu of this page shows how to make one.',
    },
  ];
}
