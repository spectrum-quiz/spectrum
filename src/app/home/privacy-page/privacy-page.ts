import { Component } from '@angular/core';
import { relayServers } from '../../room/relay-servers';
import { Panel } from '../../ui/panel/panel';
import { ManualStep } from '../manual-step/manual-step';
import { PageHeader } from '../page-header/page-header';

/**
 * A company or project on the internet that the app needs to work.
 */
interface OutsideService {
  /**
   * The name of the service.
   */
  readonly name: string;

  /**
   * What the service does for the app.
   */
  readonly task: string;

  /**
   * What the service learns about the people who play.
   */
  readonly knowledge: string;

  /**
   * Address of the page on which the service explains how it treats personal data. Left out if
   * there is none.
   */
  readonly policyAddress?: string;
}

/**
 * The page that explains in simple words how the app works and what happens to the data of the
 * people who play.
 *
 * Everything on this page is a promise. If the app ever stores something else or contacts another
 * service, this page has to say so.
 */
@Component({
  selector: 'app-privacy-page',
  imports: [ManualStep, PageHeader, Panel],
  templateUrl: './privacy-page.html',
  styleUrl: './privacy-page.scss',
})
export class PrivacyPage {
  /**
   * What the app deliberately does without, for a quick overview.
   */
  protected readonly omissions = [
    { heading: 'No account', explanation: 'A nickname is all you need to play.' },
    { heading: 'No tracking', explanation: 'We do not count visitors, show ads or set cookies.' },
    { heading: 'No database', explanation: 'We run no server that could save anything about you.' },
  ];

  /**
   * All services on the internet that take part. The relay server is only mentioned if there is
   * one.
   */
  protected readonly services: readonly OutsideService[] = [
    {
      name: 'GitHub',
      task: 'Delivers the app to your browser.',
      knowledge: 'Saves the IP addresses of visitors for security reasons.',
      policyAddress:
        'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
    },
    {
      name: 'PeerJS',
      task: 'Works like a phone book: it helps the phones to find the host screen.',
      knowledge: 'Knows the room code, but not your name.',
    },
    {
      name: 'Google',
      task: 'Tells your device the address under which others can reach it.',
      knowledge: 'Learns nothing about the game.',
      policyAddress: 'https://policies.google.com/privacy',
    },
    {
      name: 'YouTube',
      task: 'Plays the songs, but only on the host screen. Your phone never contacts it.',
      knowledge:
        'Knows which songs are played there and uses cookies, like on its own website. It belongs to Google.',
      policyAddress: 'https://policies.google.com/privacy',
    },
    ...(relayServers.length > 0
      ? [
          {
            name: 'Relay server',
            task: 'Passes messages on if a phone cannot reach the host screen directly.',
            knowledge: 'Cannot read the messages, because they are encrypted.',
          },
        ]
      : []),
  ];

  /**
   * Questions people may have about their data, with the answers.
   */
  protected readonly questions = [
    {
      question: 'Who can see my name?',
      answer:
        'Everybody who is in the same room, and nobody else. You do not have to use your real name.',
    },
    {
      question: 'Does the app listen to us?',
      answer:
        'No. It never uses a microphone or a camera. You say your answers to the people around you, and the game leader gives the points.',
    },
    {
      question: 'Who should get the room code?',
      answer:
        'Only people you want to play with. Devices that talk directly to each other also know each other’s IP address.',
    },
    {
      question: 'How do I delete my name?',
      answer:
        'Delete the data of this website in the settings of your browser. If you only want another name, type it in when you join the next time.',
    },
  ];
}
