import { test as base } from '@playwright/test';

export { expect } from '@playwright/test';
export type { Page } from '@playwright/test';

/**
 * Every spec runs silent. --mute-audio (playwright.config.ts) covers WebAudio, but on Windows
 * Chrome speaks through the operating system, past its own audio output, so speech synthesis
 * is switched off in the page itself.
 */
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      const s = window.speechSynthesis;
      if (s) Object.defineProperty(s, 'speak', { value: () => {}, configurable: true });
    });
    await use(context);
  },
});
