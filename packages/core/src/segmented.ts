import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { base, innerFocus } from './styles.js';

/** One choice. A plain string is both the value and the label. */
export type NeoOption = string | { value: string; label: string; disabled?: boolean };

export const optionOf = (option: NeoOption) =>
  typeof option === 'string' ? { value: option, label: option, disabled: false } : { disabled: false, ...option };

/**
 * A few choices side by side, one of them chosen. For up to five short ones.
 *
 * @element neo-segmented
 * @fires {Event} input - The user chose another one
 * @fires {Event} change - The user chose another one
 */
export class NeoSegmented extends LitElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [base, innerFocus, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); }
    .track {
      position: relative;
      display: flex;
      padding: 5px;
      border: 1px solid var(--neo-edge);
      border-radius: 18px;
      box-shadow: var(--neo-sunk-1);
    }
    .thumb {
      position: absolute;
      inset-block: 5px;
      inset-inline-start: calc(5px + (100% - 10px) / var(--count) * var(--at));
      width: calc((100% - 10px) / var(--count));
      border-radius: 13px;
      background: var(--neo-ground);
      box-shadow: var(--neo-raised-1);
      transition: inset-inline-start var(--neo-move) var(--neo-ease), opacity var(--neo-move);
    }
    button {
      position: relative;
      flex: 1 1 0;
      min-width: 0;
      min-height: 42px;
      padding: 0 4px;
      overflow: hidden;
      text-overflow: ellipsis;
      border: 0;
      border-radius: 13px;
      background: none;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: color var(--neo-press), transform var(--neo-move) var(--neo-ease);
    }
    button:active { transform: scale(.975); transition-duration: var(--neo-press); }
    button[aria-checked=true] { color: var(--neo-accent); }
    button:disabled { color: var(--neo-muted); cursor: not-allowed; transform: none; text-decoration: line-through; }
    .all .track { border-style: dashed; box-shadow: none; }
    .all .thumb { box-shadow: none; border: 1px dashed var(--neo-edge); }
    .all button:disabled { text-decoration: none; }
    @media (forced-colors: active) {
      button[aria-checked=true] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
    }
  `];

  readonly #internals = this.attachInternals();
  #value = '';

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** What is being chosen. Read out, not shown. */
  @property() label = '';

  /** The choices: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** Turns it off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** The chosen value. The attribute is the starting value. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = next ?? '';
    this.#internals.setFormValue(this.#value || null);
    this.requestUpdate('value', old);
  }

  @state() private disabledByForm = false;

  get form(): HTMLFormElement | null { return this.#internals.form; }
  formDisabledCallback(disabled: boolean): void { this.disabledByForm = disabled; }
  formResetCallback(): void { this.value = this.getAttribute('value') ?? ''; }
  formStateRestoreCallback(state: string | null): void { this.value = state ?? ''; }

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'radiogroup');
  }

  #pick(value: string): void {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #key(event: KeyboardEvent): void {
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const by = { ArrowRight: rtl, ArrowLeft: -rtl, ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const buttons = [...this.renderRoot.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
    const next = buttons.at((buttons.indexOf(event.target as HTMLButtonElement) + by) % buttons.length);
    next?.focus();
    next?.click();
  }

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'aria-disabled', this.disabled || this.disabledByForm ? 'true' : null);
  }

  protected override render() {
    const options = this.options.map(optionOf);
    const off = this.disabled || this.disabledByForm;
    const at = options.findIndex((option) => option.value === this.value);
    const tab = at >= 0 && !options[at]!.disabled ? at : options.findIndex((option) => !option.disabled);
    return html`<div class=${off ? 'all' : ''}><div class="track" @keydown=${this.#key} style=${styleMap({ '--count': String(Math.max(1, options.length)), '--at': String(Math.max(0, at)) })}>
      <span class="thumb" style=${styleMap({ opacity: at < 0 ? '0' : '1' })}></span>
      ${options.map((option, i) => html`<button type="button" role="radio" aria-checked=${String(i === at)} tabindex=${i === tab ? 0 : -1}
        ?disabled=${off || option.disabled} @click=${() => this.#pick(option.value)}>${option.label}</button>`)}
    </div></div>`;
  }
}

define('neo-segmented', NeoSegmented);

declare global {
  interface HTMLElementTagNameMap { 'neo-segmented': NeoSegmented }
}
