import { Component, input } from '@angular/core';

/**
 * One step of an instruction or explanation: a picture, a number, a heading and an explanation. The
 * picture is above the text on wide screens and next to it on phones.
 *
 * The explanation is whatever is written between the tags. The element with the attribute `picture`
 * becomes the picture. It may contain real building blocks of the app, such as a buzzer, because
 * nobody can press anything inside it.
 */
@Component({
  selector: 'app-manual-step',
  templateUrl: './manual-step.html',
  styleUrl: './manual-step.scss',
})
export class ManualStep {
  /**
   * The position of the step within the instruction, starting with one.
   */
  readonly number = input.required<number>();

  /**
   * What happens in this step, in very few words.
   */
  readonly heading = input.required<string>();

  /**
   * Where to look or what to use in this step, for example "On your phone".
   */
  readonly place = input.required<string>();
}
