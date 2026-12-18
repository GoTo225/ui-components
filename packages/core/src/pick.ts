import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import { floating, Popup } from './float.js';
import './icon.js';
import { listStyles } from './list.js';
import { glass } from './styles.js';
import { fill, texts } from './texts.js';

/** Nothing is typed in these boxes, they are pressed. So they are raised. */
export const pressedStyles = css`
  .box { position: relative; box-shadow: var(--neo-raised-1); cursor: pointer; }
  .arrow { position: absolute; inset-inline-end: 18px; top: calc(50% - 10px); pointer-events: none; transition: transform var(--neo-move) var(--neo-ease); }
  .open .arrow { transform: rotate(180deg); }
  #control { padding-inline-end: 48px; font-weight: 600; text-overflow: ellipsis; cursor: pointer; }
`;

export const pickStyles = [...entryStyles, glass, floating, boxStyles, listStyles, pressedStyles, css`
  /* It is a text box only for the browser, which then knows how to name it and what is missing. */
  #control { caret-color: transparent; user-select: none; -webkit-user-select: none; }
  #control::selection { background: none; }
`];

/** Base for a box that says what is chosen, and opens a panel of glass to choose from. */
export abstract class NeoPick extends NeoBox {
  /** What it says while nothing is chosen. */
  @property() placeholder = '';

  // After the property: from then on, every one that is set asks what is chosen, and only the class below knows.
  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'text', autocomplete: 'off', inputMode: 'none', spellcheck: false });

  protected readonly popup: Popup = new Popup(this, () => this.native.focus({ preventScroll: true }));

  protected abstract readonly kind: 'listbox' | 'tree';
  /** What is chosen, in words. */
  protected abstract get text(): string;
  protected abstract surface(): unknown;
  protected abstract onKey(event: KeyboardEvent): void;
  /** Runs before it opens. */
  protected begin(): void {}

  protected override prepare(): void {
    const { native } = this;
    native.placeholder = this.placeholder;
    if (native.value !== this.text) native.value = this.text;
  }

  protected override firstUpdated(): void {
    const { native, popup } = this;
    native.setAttribute('role', 'combobox');
    native.setAttribute('aria-haspopup', this.kind);
    native.setAttribute('aria-controls', 'panel');
    native.addEventListener('beforeinput', (event) => event.preventDefault());
    native.addEventListener('pointerdown', () => popup.pressed());
    native.addEventListener('mousedown', (event) => {
      if (event.button) return;
      event.preventDefault(); // marks no text
      native.focus();
    });
    native.addEventListener('click', () => { if (popup.free) void this.#show(); });
    native.addEventListener('keydown', (event) => {
      if (![' ', 'Enter', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation(); // Enter opens it, and does not send the form
      void this.#show();
    });
    super.firstUpdated();
  }

  async #show(): Promise<void> {
    if (this.inactive) return;
    this.begin();
    await this.popup.show('[aria-selected=true]:not([aria-disabled=true]), [aria-checked=true]:not([aria-disabled=true])', '.option:not([aria-disabled=true])');
  }

  protected get items(): HTMLElement[] { return [...this.renderRoot.querySelectorAll<HTMLElement>('.option:not([aria-disabled=true])')]; }

  protected override updated(): void {
    super.updated();
    this.native.setAttribute('aria-expanded', String(this.popup.open));
  }

  protected override render() {
    const { open } = this.popup;
    return html`<div class=${open ? 'open' : ''}>${this.frame({ after: html`<neo-icon class="arrow" name="down"></neo-icon>` })}
      <div id="panel" class="panel glass ${this.kind}" popover="auto" role=${this.kind} tabindex="-1" aria-label=${this.label || this.getAttribute('aria-label') || this.placeholder}
        aria-multiselectable=${this.many ? 'true' : nothing} @beforetoggle=${this.popup.onToggle} @keydown=${this.onKey}>${open ? this.surface() : nothing}</div></div>`;
  }

  protected readonly many: boolean = false;
}

/** Base for choosing more than one. */
export abstract class NeoPickMany extends NeoPick {
  protected override readonly many = true;

  #value: string[] = [];

  /** The chosen values. Form data holds each of them under the same name. The attribute is JSON, and the starting value. */
  @property({ type: Array })
  get value(): string[] { return this.#value; }
  set value(next: string[]) {
    const old = this.#value;
    this.#value = Array.isArray(next) ? next.map(String) : [];
    this.requestUpdate('value', old);
  }

  protected override get formValue(): FormData | null { return listData(this.name, this.#value); }
  protected override get formState(): string { return JSON.stringify(this.#value); }
  protected override restore(state: string | null): void { this.value = listFrom(state ?? this.getAttribute('value')); }

  protected choose(value: string[]): void {
    this.value = value;
    this.tell('input', 'change');
  }

  /** A few by name, more than that as a number. */
  protected say(names: string[]): string { return names.length > 3 ? fill(texts.chosen, { count: names.length }) : names.join(', '); }
}

/** One entry of form data per value, as a native multiple select does it. */
export function listData(name: string, values: string[]): FormData | null {
  if (!name || !values.length) return null;
  const data = new FormData();
  for (const value of values) data.append(name, value);
  return data;
}

/** The values from an attribute or from what the browser kept. */
export function listFrom(text: string | null): string[] {
  try {
    const found: unknown = JSON.parse(text || '[]');
    return Array.isArray(found) ? found.map(String) : [];
  } catch { return []; }
}
