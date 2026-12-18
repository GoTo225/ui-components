import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel } from './aria.js';
import { define } from './define.js';
import { entryStyles, NeoEntry } from './entry.js';
import { clamp, format } from './format.js';
import { base } from './styles.js';
import { fill, texts } from './texts.js';

const star = html`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.8l-5.3 2.9 1.1-5.9L3.5 9.7l5.9-.8z"></path></svg>`;

/**
 * How good it was, in stars. A second tap on the same star takes it back, unless it is required.
 *
 * @element neo-rating
 * @fires {Event} input - The user chose another number of stars
 * @fires {Event} change - The user chose another number of stars
 */
export class NeoRating extends NeoEntry {
  static override styles = [base, ...entryStyles, css`
    .label { margin-bottom: 4px; }
    .stars { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-inline-start: -8px; }
    .stars > b { margin-inline-start: 10px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .star { position: relative; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 14px; background: none; color: var(--neo-accent); }
    button.star { cursor: pointer; }
    .star svg { display: block; width: 28px; height: 28px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
    .full { position: absolute; inset-block: 8px; inset-inline-start: 8px; overflow: hidden; opacity: 0; transform: scale(.6); transition: opacity var(--neo-press) var(--wait), transform var(--neo-move) var(--neo-pop) var(--wait); }
    .full svg { fill: currentColor; }
    .full.on { opacity: 1; transform: none; }
    @media (hover: hover) { button.star:hover:not(:disabled) { box-shadow: var(--neo-raised-1); } }
    button.star:active { transform: scale(.94); }
    button.star:disabled { color: var(--neo-edge); cursor: not-allowed; transform: none; }
    .wrong .star { color: var(--neo-danger); }
  `];

  #value = 0;

  // Never shown. It knows whether a choice is missing, and how to say so.
  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'radio', name: 'one' });

  /** How many stars, 0 for none yet. The attribute is the starting value. */
  @property({ type: Number })
  get value(): number { return this.#value; }
  set value(next: number) {
    const old = this.#value;
    this.#value = Number(next) || 0;
    this.requestUpdate('value', old);
  }

  /** How many stars there are. */
  @property({ type: Number }) max = 5;

  /** Only shows it, also parts of a star: for an average. */
  @property({ type: Boolean }) readonly = false;

  protected override get formValue(): string | null { return this.#value ? String(this.#value) : null; }
  protected override get anchor(): HTMLElement { return this.renderRoot?.querySelector<HTMLElement>('button[tabindex="0"]') ?? this.native; }
  protected override prepare(): void { this.native.checked = this.#value > 0 || this.readonly; }
  protected override restore(state: string | null): void { this.value = Number(state ?? this.getAttribute('value') ?? 0); }

  #pick(value: number): void {
    this.value = value;
    this.tell('input', 'change');
  }

  #key(event: KeyboardEvent): void {
    const side = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowUp: 1, ArrowDown: -1, ArrowRight: side, ArrowLeft: -side }[event.key];
    if (!by) return;
    event.preventDefault();
    const next = clamp(Math.round(this.#value) + by, 1, this.max);
    if (next !== this.#value) this.#pick(next);
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('button[tabindex="0"]')?.focus());
  }

  get #text(): string { return fill(texts.partOf, { part: format(this, this.#value), all: format(this, this.max) }); }

  protected override updated(): void {
    setAttr(this, 'role', this.readonly ? 'img' : 'radiogroup');
    setLabel(this, this.readonly ? [this.label, this.#text].filter(Boolean).join(', ') : this.label);
    setAttr(this, 'aria-required', this.required && !this.readonly ? 'true' : null);
    setAttr(this, 'aria-invalid', this.wrong ? 'true' : null);
    setAttr(this, 'aria-disabled', this.inactive ? 'true' : null);
  }

  protected override render() {
    const stars = Array.from({ length: Math.max(1, this.max) }, (_, i) => i + 1);
    const tab = clamp(Math.round(this.#value), 1, this.max);
    const look = (n: number) => {
      const part = clamp(this.#value - n + 1, 0, 1);
      // The star itself is 20 wide, with 4 free on each side.
      return html`${star}<span class="full ${part ? 'on' : ''}" style=${styleMap({ width: `${part && part < 1 ? 4 + part * 20 : 28}px`, '--wait': `${n * 22}ms` })}>${star}</span>`;
    };
    return html`<div class="${this.wrong ? 'wrong' : ''} ${this.inactive ? 'off' : ''}">
      ${this.label ? html`<span class="label" aria-hidden="true">${this.label}</span>` : nothing}
      <div class="stars" @keydown=${this.#key}>${stars.map((n) => (this.readonly ? html`<span class="star">${look(n)}</span>` : html`<button type="button" class="star" role="radio" aria-checked=${n === this.#value} tabindex=${n === tab ? 0 : -1}
        aria-label=${fill(texts.partOf, { part: n, all: this.max })} aria-describedby=${n === tab ? 'message' : nothing} ?disabled=${this.inactive} @click=${() => this.#pick(n === this.#value && !this.required ? 0 : n)}>${look(n)}</button>`))}<b aria-hidden="true">${this.#value ? this.#text : ''}</b></div>
      ${this.message()}
    </div>`;
  }
}

define('neo-rating', NeoRating);

declare global {
  interface HTMLElementTagNameMap { 'neo-rating': NeoRating }
}
