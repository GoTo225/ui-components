import { css, html } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import { floating, Popup } from './float.js';
import './icon.js';
import { ListKeys, listStyles, optionOf, wordsOf, type NeoOption } from './list.js';
import { pressedStyles } from './pick.js';
import { base, glass } from './styles.js';

/**
 * One of many. A mouse or the keyboard opens a list of glass, a finger the picker of the phone.
 *
 * @element neo-select
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoSelect extends NeoBox {
  static override styles = [base, ...entryStyles, glass, floating, boxStyles, listStyles, pressedStyles, css`
    #control option { background: var(--neo-ground); color: var(--neo-ink); }
    .entry:not(.filled) #control { color: var(--neo-muted); }
    .float:not(.filled) .control:not(:focus-within) #control { color: transparent; }
  `];

  // Before the control: from then on, every property that is set asks for them.
  #value = '';
  #listed: unknown[] = [];
  #finger = false;

  protected readonly native: HTMLSelectElement = document.createElement('select');

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** The choices: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** What it says while nothing is chosen. Unless it is required, the user can go back to it. */
  @property() placeholder = '';

  readonly #popup: Popup = new Popup(this, () => this.native.focus({ preventScroll: true }));
  readonly #keys = new ListKeys((item) => item.click(), () => this.#popup.close());

  protected override get formValue(): string { return this.#value; }

  protected override get filled(): boolean { return this.#all.some((one) => one.value === this.#value && (one.value !== '' || !this.placeholder)); }

  /** The placeholder is a choice as well, as long as nothing is fine too. */
  get #all() {
    const options = this.options.map(optionOf);
    return this.placeholder && !this.required ? [{ value: '', label: this.placeholder, disabled: false }, ...options] : options;
  }

  protected override prepare(): void {
    const { native } = this;
    const now = [this.options, this.placeholder, this.required];
    if (now.some((one, i) => one !== this.#listed[i])) {
      this.#listed = now;
      const items = this.#all.map((one) => Object.assign(new Option(one.label, one.value), { disabled: one.disabled }));
      if (this.placeholder && this.required) items.unshift(Object.assign(new Option(this.placeholder, ''), { disabled: true, hidden: true }));
      native.replaceChildren(...items);
    }
    const at = [...native.options].findIndex((one) => one.value === this.#value);
    if (native.selectedIndex !== at) native.selectedIndex = at;
  }

  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  protected override firstUpdated(): void {
    super.firstUpdated();
    const { native } = this;
    native.addEventListener('input', () => { this.value = native.value; });
    native.addEventListener('pointerdown', (event) => {
      this.#finger = event.pointerType === 'touch';
      this.#popup.pressed();
    });
    // Keeps the browser's own list shut, but not the one of a phone.
    native.addEventListener('mousedown', (event) => {
      if (this.#finger || event.button) return;
      event.preventDefault();
      native.focus();
    });
    native.addEventListener('click', () => {
      if (!this.#finger && this.#popup.free) this.#show();
    });
    native.addEventListener('keydown', (event) => {
      if (![' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      this.#show();
    });
  }

  #show(): void {
    if (!this.inactive && this.#all.length) void this.#popup.show('[aria-selected=true]:not([aria-disabled=true])', '.option:not([aria-disabled=true])');
  }

  #pick(value: string): void {
    this.#popup.close();
    if (value === this.#value) return;
    this.value = value;
    this.tell('input', 'change');
  }

  #key(event: KeyboardEvent): void { this.#keys.press(event, [...this.renderRoot.querySelectorAll<HTMLElement>('.option:not([aria-disabled=true])')]); }

  protected override render() {
    return html`<div class=${this.#popup.open ? 'open' : ''}>${this.frame({ after: html`<neo-icon class="arrow" name="down"></neo-icon>` })}
      <div class="panel glass" popover="auto" role="listbox" tabindex="-1" aria-label=${this.label || this.getAttribute('aria-label') || this.placeholder} @beforetoggle=${this.#popup.onToggle} @keydown=${this.#key}>
        ${this.#all.map((one) => html`<div class="option" role="option" tabindex="-1" aria-selected=${one.value === this.#value} aria-disabled=${one.disabled}
          @click=${() => { if (!one.disabled) this.#pick(one.value); }}><neo-icon class="mark" name="check"></neo-icon>${wordsOf(one)}</div>`)}
      </div></div>`;
  }
}

define('neo-select', NeoSelect);

declare global {
  interface HTMLElementTagNameMap { 'neo-select': NeoSelect }
}
