import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { define } from './define.js';
import { entryStyles, NeoBox } from './entry.js';
import { base } from './styles.js';

/**
 * A short code, one box per character: to pair a device or confirm a sign-in.
 * It is one field for the browser, so pasting and codes from a message just work.
 *
 * @element neo-code-input
 * @fires {Event} input - The user types
 * @fires {Event} change - The code is complete, or the user left
 */
export class NeoCodeInput extends NeoBox {
  static override styles = [base, ...entryStyles, css`
    .code { position: relative; display: flex; gap: clamp(4px, 2%, 10px); max-width: calc(var(--count) * 66px); }
    .cell { position: relative; flex: 1; display: grid; place-items: center; min-width: 0; height: 60px; border: 1px solid var(--neo-edge); border-radius: var(--neo-radius); box-shadow: var(--neo-sunk-1); font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; transition: border-color var(--neo-move); }
    .cell b { animation: land var(--neo-move) var(--neo-pop); }
    @keyframes land { from { opacity: 0; transform: translateY(-6px) scale(.8); } }
    @media (prefers-reduced-motion: reduce) { .cell b, .at.empty::after { animation: none !important; } }
    /* The real field lies on top and is invisible. The boxes show what is in it. */
    #control { position: absolute; inset: 0; z-index: 1; width: 100%; margin: 0; padding: 0; border: 0; opacity: 0; font-size: 22px; cursor: text; }
    #control:disabled { cursor: not-allowed; }
    @media (hover: hover) { .code:hover .cell { border-color: var(--neo-ink); } }
    #control:focus ~ .at { outline: 3px solid var(--neo-accent); outline-offset: 2px; }
    #control:focus ~ .at.empty::after { content: ""; width: 2px; height: 26px; background: var(--neo-accent); animation: blink 1.1s steps(2, jump-none) infinite; }
    @keyframes blink { to { opacity: 0; } }
    .wrong .cell { border-color: var(--neo-danger); box-shadow: var(--neo-sunk-1), 0 0 0 1px var(--neo-danger); }
    .off .code .cell { border: 1px dashed var(--neo-edge); box-shadow: none; }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #value = '';
  #told = '';
  #late = 0;

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', autocomplete: 'one-time-code', autocapitalize: 'characters', spellcheck: false });

  /** The code so far. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.#told = this.#value;
    this.requestUpdate('value', old);
  }

  /** How many characters it has. */
  @property({ type: Number }) length = 6;

  /** Digits only, or also letters. Those become capitals. */
  @property() type: 'number' | 'text' = 'number';

  /** The box that is typed into. */
  @state() private at = 0;

  protected override get formValue(): string { return this.#value; }
  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  #clean(text: string): string { return (this.type === 'text' ? text.replace(/[^0-9A-Za-z]/g, '').toUpperCase() : text.replace(/\D/g, '')).slice(0, this.length); }

  protected override prepare(): void {
    const { native } = this;
    native.inputMode = this.type === 'text' ? 'text' : 'numeric';
    native.pattern = `${this.type === 'text' ? '[0-9A-Z]' : '[0-9]'}{${this.length || 1}}`;
    if (native.value !== this.#value) native.value = this.#value;
  }

  protected override firstUpdated(): void {
    const { native } = this;
    native.addEventListener('input', (event) => {
      event.stopPropagation(); // told below, before the code is complete
      const caret = this.#clean(native.value.slice(0, native.selectionStart ?? undefined)).length;
      const told = this.#told;
      this.value = this.#clean(native.value);
      this.#told = told;
      native.value = this.#value;
      this.#go(caret);
      this.tell('input');
      if (this.#value.length === this.length) this.#done();
    });
    native.addEventListener('change', (event) => event.stopImmediatePropagation());
    native.addEventListener('blur', () => this.#done());
    native.addEventListener('focus', () => this.#go(this.#value.length));
    native.addEventListener('click', (event) => {
      const cells = [...this.renderRoot.querySelectorAll('.cell')];
      const hit = cells.findIndex((cell) => { const box = cell.getBoundingClientRect(); return event.clientX >= box.left && event.clientX <= box.right; });
      const to = hit < 0 ? this.#value.length : hit;
      this.#go(to);
      this.#late = window.setTimeout(() => this.#go(to)); // Safari moves the caret once more after the click
    });
    native.addEventListener('keydown', (event) => {
      if (this.#late) this.#go(this.at); // a key can be faster than that
      const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const to = { ArrowLeft: this.at - rtl, ArrowRight: this.at + rtl, ArrowUp: 0, Home: 0, ArrowDown: this.length, End: this.length }[event.key];
      if (event.key === 'Backspace' && native.selectionEnd! > native.selectionStart! && this.at < this.#value.length - 1) {
        // Between others, Backspace takes the one before, as in any text.
        native.setSelectionRange(this.at, this.at);
      }
      if (to === undefined || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      this.#go(to);
    });
    super.firstUpdated();
  }

  #done(): void {
    if (this.#value === this.#told) return;
    this.#told = this.#value;
    this.tell('change');
  }

  /** Marks one character, so that typing replaces it. */
  #go(to: number): void {
    clearTimeout(this.#late);
    this.#late = 0;
    const { native } = this;
    this.at = Math.max(0, Math.min(to, this.#value.length, this.length - 1));
    native.setSelectionRange(this.at, Math.min(this.at + 1, this.#value.length));
  }

  protected override render() {
    const label = this.label && this.labelStyle !== 'hidden';
    const cells = Array.from({ length: Math.max(1, this.length) }, (_, i) => this.#value[i] ?? '');
    return html`<div class="entry ${this.wrong ? 'wrong' : ''} ${this.inactive ? 'off' : ''}">
      ${label ? html`<label class="label" for="control">${this.label}</label>` : nothing}
      <div class="code" dir="ltr" style="--count: ${cells.length}">${this.native}${cells.map((one, i) => html`<span class="cell ${i === this.at ? 'at' : ''} ${one ? '' : 'empty'}" aria-hidden="true">${one ? html`<b>${one}</b>` : nothing}</span>`)}</div>
      ${this.message()}
    </div>`;
  }
}

define('neo-code-input', NeoCodeInput);

declare global {
  interface HTMLElementTagNameMap { 'neo-code-input': NeoCodeInput }
}
