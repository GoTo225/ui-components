import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { boxStyles, entryStyles, NeoBox } from './entry.js';
import './icon.js';
import { base } from './styles.js';
import { texts } from './texts.js';

/**
 * An exact number, typed or stepped. For a rough one by feel, take neo-slider.
 *
 * @element neo-number
 * @fires {Event} input - The number changes, also while typing
 * @fires {Event} change - The user is done
 */
export class NeoNumber extends NeoBox {
  static override styles = [base, ...entryStyles, boxStyles, css`
    .box { flex: 0 1 var(--width, 110px); }
    #control { padding: 0 8px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; -moz-appearance: textfield; appearance: textfield; }
    #control::-webkit-inner-spin-button, #control::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
    .unit { color: var(--neo-muted); }
  `];

  protected readonly native: HTMLInputElement = document.createElement('input');

  #value: number | undefined;

  /** The number, or undefined while it is empty. The attribute is the starting value. */
  @property({ type: Number })
  get value(): number | undefined { return this.#value; }
  set value(next: number | undefined) {
    const old = this.#value;
    this.#value = next == null || Number.isNaN(Number(next)) ? undefined : Number(next);
    this.requestUpdate('value', old);
  }

  /** The smallest number. */
  @property({ type: Number }) min: number | undefined;

  /** The largest number. */
  @property({ type: Number }) max: number | undefined;

  /** The distance between two numbers. */
  @property({ type: Number }) step = 1;

  /** What it counts, behind it: "radiators". */
  @property() unit = '';

  constructor() {
    super();
    this.native.type = 'number';
    this.native.autocomplete = 'off';
  }

  protected override get formValue(): string | null { return this.#value === undefined ? null : String(this.#value); }

  protected override prepare(): void {
    const { native } = this;
    native.min = this.min === undefined ? '' : String(this.min);
    native.max = this.max === undefined ? '' : String(this.max);
    native.step = this.step > 0 ? String(this.step) : 'any';
    native.inputMode = (this.min ?? -1) < 0 ? '' : this.step % 1 ? 'decimal' : 'numeric'; // the number pad of an iPhone has no minus
    // Half a number, such as "-", reads as empty. Leave it, the user is still typing.
    const now = native.value === '' ? undefined : native.valueAsNumber;
    if (now !== this.#value) native.value = this.#value === undefined ? '' : String(this.#value);
  }

  protected override restore(state: string | null): void {
    this.native.value = '';
    const text = state ?? this.getAttribute('value') ?? '';
    this.value = text === '' ? undefined : Number(text);
  }

  protected override firstUpdated(): void {
    super.firstUpdated();
    this.native.addEventListener('input', () => { this.value = this.native.value === '' ? undefined : this.native.valueAsNumber; });
  }

  #go(up: boolean): void {
    const { native } = this;
    const before = native.value;
    if (before === '') native.value = String(this.min ?? 0);
    else if (up) native.stepUp();
    else native.stepDown();
    if (native.value === before) return;
    this.value = native.valueAsNumber;
    this.tell('input', 'change');
  }

  protected override render() {
    const button = (up: boolean, stop: boolean) => html`<neo-button icon-only tabindex="-1" aria-label=${up ? texts.oneMore : texts.oneLess} ?disabled=${this.inactive || stop} @click=${() => this.#go(up)}><neo-icon name=${up ? 'plus' : 'minus'}></neo-icon></neo-button>`;
    const { value, min, max } = this;
    return this.frame({
      left: button(false, value !== undefined && min !== undefined && value <= min),
      right: html`${button(true, value !== undefined && max !== undefined && value >= max)}${this.unit ? html`<span class="unit" id="unit">${this.unit}</span>` : nothing}`,
    });
  }

  protected override updated(): void {
    super.updated();
    this.native.setAttribute('aria-describedby', this.unit ? 'unit message' : 'message');
  }
}

define('neo-number', NeoNumber);

declare global {
  interface HTMLElementTagNameMap { 'neo-number': NeoNumber }
}
