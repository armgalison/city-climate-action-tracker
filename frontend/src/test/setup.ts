import '@testing-library/jest-dom/vitest';
import { i18n } from '@/i18n';

// The chart measures its container, which jsdom does not lay out.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// The map library looks up what is under the pointer.
document.elementFromPoint = () => null;

// jsdom has no modal dialogs. The end-to-end tests cover the real ones.
Object.assign(HTMLDialogElement.prototype, {
  showModal(this: HTMLDialogElement) {
    this.open = true;
  },
  close(this: HTMLDialogElement) {
    this.open = false;
  },
});

afterEach(async () => {
  vi.unstubAllGlobals();
  await i18n.changeLanguage('en');
});
