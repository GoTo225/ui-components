import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { define } from './define.js';
import { entryStyles, NeoEntry } from './entry.js';
import './icon.js';
import { ListKeys, listStyles, optionOf, wordsOf, type NeoOption } from './list.js';
import { base } from './styles.js';

/**
 * One of some, in a list that is always in view and scrolls when it gets long.
 *
 * @element neo-listbox
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoListbox extends NeoEntry {
  static override styles = [base, ...entryStyles, listStyles, css`
    .list { display: flex; flex-direction: column; gap: 4px; max-height: var(--neo-listbox-height, 320px); padding: 8px; border: 1px solid var(--neo-edge); border-radius: 22px; box-shadow: var(--neo-sunk-1); overflow: auto; overscroll-behavior: contain; }
    .option { transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease); }
    /* The chosen one comes up out of the hollow. */
    .option[aria-selected=true] { background: var(--neo-ground); box-shadow: var(--neo-raised-1); color: var(--neo-accent); }
    @media (hover: hover) { .option:hover:not([aria-selected=true], [aria-disabled=true]) { background: none; box-shadow: inset 0 0 0 1px var(--neo-edge); } }
    .wrong .list { border-color: var(--neo-danger); outline: 1px solid var(--neo-danger); }
    .off .list { border-style: dashed; box-shadow: none; }
    .off .option[aria-selected=true] { box-shadow: none; color: inherit; }
  `];

  #value = '';

  // Never shown. It knows whether a choice is missing, and how to say so.
  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'radio', name: 'one' });

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = String(next ?? '');
    this.requestUpdate('value', old);
  }

  /** The choices: strings, or objects with value, label and note. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  #keys = new ListKeys((item) => item.click());

  protected override get formValue(): string | null { return this.#value || null; }
  protected override get anchor(): HTMLElement { return this.renderRoot?.querySelector<HTMLElement>('[tabindex="0"]') ?? this.native; }
  protected override prepare(): void { this.native.checked = this.#value !== ''; }
  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  #pick(value: string): void {
    if (value === this.#value) return;
    this.value = value;
    this.tell('input', 'change');
  }

  /** As with radio buttons, the choice goes where the keys go. */
  #key(event: KeyboardEvent): void {
    if (this.inactive || !this.#keys.press(event, [...this.renderRoot.querySelectorAll<HTMLElement>('.option:not([aria-disabled=true])')])) return;
    const now = this.shadowRoot!.activeElement as HTMLElement | null;
    if (now !== event.target) now?.click();
  }

  protected override render() {
    const options = this.options.map(optionOf);
    const at = options.findIndex((one) => one.value === this.#value);
    const tab = at >= 0 && !options[at]!.disabled ? at : options.findIndex((one) => !one.disabled);
    return html`<div class="${this.wrong ? 'wrong' : ''} ${this.inactive ? 'off' : ''}">
      ${this.label ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
      <div class="list" role="listbox" aria-label=${this.label || this.getAttribute('aria-label') || nothing} aria-describedby="message" aria-required=${this.required ? 'true' : nothing} aria-invalid=${this.wrong ? 'true' : nothing} aria-disabled=${this.inactive ? 'true' : nothing} @keydown=${this.#key}>
        ${options.map((one, i) => {
          const off = this.inactive || one.disabled;
          return html`<div class="option" role="option" tabindex=${this.inactive ? nothing : i === tab ? 0 : -1} aria-selected=${i === at} aria-disabled=${one.disabled || this.inactive} @click=${() => { if (!off) this.#pick(one.value); }}>${wordsOf(one)}<neo-icon class="mark" name="check"></neo-icon></div>`;
        })}
      </div>
      ${this.message()}
    </div>`;
  }
}

define('neo-listbox', NeoListbox);

declare global {
  interface HTMLElementTagNameMap { 'neo-listbox': NeoListbox }
}
