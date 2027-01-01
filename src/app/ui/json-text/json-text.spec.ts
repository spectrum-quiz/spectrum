import { inputBinding } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { JsonText } from './json-text';

describe('JsonText', () => {
  it('shows exactly the given text, including spaces, line breaks and mistakes', async () => {
    const text =
      '{\n  "title": "Say \\"Hi\\"",\n  "year": 1985,\n  "tags": ["80s pop", "oops]\n}\n';
    const fixture = TestBed.createComponent(JsonText, {
      bindings: [inputBinding('text', () => text)],
    });
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toBe(text);
  });
});
