import { css } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoTyped } from './entry.js';
import { base } from './styles.js';

const SLOTS: Record<string, RegExp> = { 9: /[0-9]/, A: /[A-Za-z]/, '*': /[0-9A-Za-z]/ };

/** Puts what was typed into the mask. Letters become capitals, everything that does not fit is left out. */
function fit(text: string, mask: string): string {
  const typed = [...text];
  let out = '';
  let fixed = '';
  for (const slot of mask) {
    const wanted = SLOTS[slot];
    if (!wanted) {
      fixed += slot;
      if (typed[0] === slot) typed.shift();
      continue;
    }
    while (typed.length && !wanted.test(typed[0]!)) typed.shift();
    if (!typed.length) break;
    // What is fixed only shows once something follows it. Otherwise it could not be deleted.
    out += fixed + typed.shift()!.toUpperCase();
    fixed = '';
  }
  return out;
}

const count = (text: string): number => text.replace(/[^0-9A-Za-z]/g, '').length;

/**
 * A text with a fixed shape, for example a serial number. It puts the dashes in by itself.
 *
 * @element neo-mask
 * @fires {Event} input - The user types
 * @fires {Event} change - The user is done
 */
export class NeoMask extends NeoTyped {
  static override styles = [base, ...entryStyles, boxStyles, css`
    #control { font-family: var(--neo-font-mono, ui-monospace, 'Cascadia Mono', Consolas, monospace); letter-spacing: .06em; }
  `];

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', autocapitalize: 'characters', spellcheck: false });
  #before = '';
  #told = '';

  /** The shape: 9 is a digit, A a letter, * one of both. Everything else is fixed, for example "AA-99-99". */
  @property() mask = '';

  protected override prepare(): void {
    const { native, mask } = this;
    native.inputMode = mask && !/[A*]/.test(mask) ? 'numeric' : 'text';
    native.pattern = [...(mask ?? '')].map((slot) => ({ 9: '[0-9]', A: '[A-Z]', '*': '[0-9A-Z]' })[slot] ?? slot.replace(/[\\^$.*+?()[\]{}|/]/, '\\$&')).join('');
    if (mask) {
      const text = fit(this.value, mask);
      if (text !== this.value) { this.value = text; return; } // comes back here
    }
    super.prepare();
    this.#before = native.value;
  }

  protected override firstUpdated(): void {
    const { native } = this;
    // Before the shared listener, which takes the text over.
    native.addEventListener('input', (event) => {
      if (!this.mask) return;
      let text = native.value;
      let caret = native.selectionStart ?? text.length;
      // Only a dash was deleted, and it would come straight back. So the character before it goes.
      if ((event as InputEvent).inputType === 'deleteContentBackward' && text.length < this.#before.length && count(text) === count(this.#before)) {
        const head = text.slice(0, caret).replace(/[0-9A-Za-z][^0-9A-Za-z]*$/, '');
        text = head + text.slice(caret);
        caret = head.length;
      }
      const ahead = count(text.slice(0, caret));
      const shown = fit(text, this.mask);
      native.value = shown;
      let at = 0;
      for (let seen = 0; at < shown.length && seen < ahead; at++) if (/[0-9A-Za-z]/.test(shown[at]!)) seen++;
      native.setSelectionRange(at, at);
    });
    // A field whose text is set while typing does not reliably say that it changed. So this does.
    const done = () => {
      if (this.value === this.#told) return;
      this.#told = this.value;
      this.tell('change');
    };
    native.addEventListener('change', (event) => event.stopImmediatePropagation());
    native.addEventListener('focus', () => { this.#told = this.value; });
    native.addEventListener('blur', done);
    native.addEventListener('keydown', (event) => { if (event.key === 'Enter') done(); });
    super.firstUpdated();
  }

  protected override render() { return this.frame(); }
}

define('neo-mask', NeoMask);

declare global {
  interface HTMLElementTagNameMap { 'neo-mask': NeoMask }
}
