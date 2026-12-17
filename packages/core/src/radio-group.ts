import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { entryStyles, NeoEntry } from './entry.js';
import { optionOf, type NeoOption } from './segmented.js';
import { base } from './styles.js';

/**
 * One of a few, all of them in view. For short ones side by side there is neo-segmented, for many neo-select.
 *
 * @element neo-radio-group
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoRadioGroup extends NeoEntry {
  static override styles = [base, ...entryStyles, css`
    .label { margin-bottom: 4px; }
    .all { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
    .row .all { flex-flow: row wrap; gap: 4px 28px; }
    button { display: flex; align-items: center; gap: 14px; min-height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; text-align: start; cursor: pointer; }
    i { position: relative; flex: none; width: 28px; height: 28px; border: 1px solid var(--neo-edge); border-radius: 50%; background: var(--neo-ground); box-shadow: var(--neo-sunk-1); transition: border-color var(--neo-move); }
    i::after { content: ""; position: absolute; inset: 6px; border-radius: 50%; background: var(--neo-accent); transform: scale(0); transition: transform var(--neo-move) var(--neo-pop); }
    [aria-checked=true] i::after { transform: none; }
    @media (hover: hover) { button:hover i { border-color: var(--neo-ink); } }
    .wrong i { border-color: var(--neo-danger); box-shadow: var(--neo-sunk-1), 0 0 0 1px var(--neo-danger); }
    button:disabled { color: var(--neo-muted); cursor: not-allowed; }
    button:disabled i { border: 1px dashed var(--neo-edge); box-shadow: none; }
    button:disabled i::after { background: var(--neo-edge); }
    @media (forced-colors: active) { i::after { forced-color-adjust: none; background: Highlight; } }
  `];

  // Never shown. It knows whether a choice is missing, and how to say so.
  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'radio', name: 'one' });

  #value = '';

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

  /** Side by side, as far as there is room. */
  @property({ type: Boolean }) row = false;

  protected override get formValue(): string | null { return this.#value || null; }
  protected override get anchor(): HTMLElement { return this.renderRoot?.querySelector<HTMLElement>('button[tabindex="0"]') ?? this.native; }
  protected override prepare(): void { this.native.checked = this.#value !== ''; }
  protected override restore(state: string | null): void { this.value = state ?? this.getAttribute('value') ?? ''; }

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'radiogroup');
  }

  #pick(value: string): void {
    if (value === this.#value) return;
    this.value = value;
    this.tell('input', 'change');
  }

  #key(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl, ArrowLeft: -rtl }[event.key];
    if (!by) return;
    event.preventDefault();
    const buttons = [...this.renderRoot.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const next = buttons.at((buttons.indexOf(event.target as HTMLButtonElement) + by) % buttons.length);
    next?.focus();
    next?.click();
  }

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'aria-required', this.required ? 'true' : null);
    setAttr(this, 'aria-invalid', this.wrong ? 'true' : null);
    setAttr(this, 'aria-disabled', this.inactive ? 'true' : null);
  }

  protected override render() {
    const options = this.options.map(optionOf);
    const at = options.findIndex((one) => one.value === this.#value);
    const tab = at >= 0 && !options[at]!.disabled ? at : options.findIndex((one) => !one.disabled);
    return html`<div class="${this.wrong ? 'wrong' : ''} ${this.row ? 'row' : ''} ${this.inactive ? 'off' : ''}">
      ${this.label ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
      <div class="all" @keydown=${this.#key}>${options.map((one, i) => html`<button type="button" role="radio" aria-checked=${i === at} tabindex=${i === tab ? 0 : -1} ?disabled=${this.inactive || one.disabled}
        aria-describedby=${i === tab ? 'message' : nothing} @click=${() => this.#pick(one.value)}><i></i>${one.label}</button>`)}</div>
      ${this.message()}
    </div>`;
  }
}

define('neo-radio-group', NeoRadioGroup);

declare global {
  interface HTMLElementTagNameMap { 'neo-radio-group': NeoRadioGroup }
}
