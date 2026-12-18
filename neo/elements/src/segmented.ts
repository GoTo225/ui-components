import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import { base, innerFocus } from './styles.js';

/**
 * A few choices side by side, one of them chosen. For up to five short ones.
 * While it is held, the chosen piece turns into a drop of glass and follows the finger. Letting go chooses.
 * Choices can have an icon. With icon-only it is a button group, such as left, centre and right.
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
      border-radius: 28px;
      box-shadow: var(--neo-sunk-1);
      cursor: pointer;
      touch-action: pan-y;
    }
    .thumb {
      position: absolute;
      inset-block: 5px;
      inset-inline-start: calc(5px + (100% - 10px) / var(--count) * var(--at));
      width: calc((100% - 10px) / var(--count));
      border-radius: 30px;
      background: var(--neo-ground);
      box-shadow: var(--neo-raised-1);
      pointer-events: none;
      transition:
        inset-inline-start var(--neo-move) var(--neo-pop), inset-block var(--neo-move) var(--neo-pop), transform var(--neo-move) var(--neo-pop),
        background-color var(--neo-press), box-shadow var(--neo-move) var(--neo-ease), opacity var(--neo-move);
    }
    /* Lifted off the ground, so it is glass: clear, above the words, and a little larger than its track. */
    .held .thumb {
      z-index: 1;
      inset-block: -3px;
      transform: scaleX(1.06);
      background: rgba(255, 255, 255, .07);
      box-shadow:
        0 0 0 .5px var(--neo-glass-shade), 0 12px 30px var(--neo-glass-shade),
        inset 1.5px 1.5px 1px -.5px var(--neo-glass-rim), inset -1px -1px 1px var(--neo-glass-glow), inset 0 0 14px var(--neo-glass-glow);
      -webkit-backdrop-filter: saturate(1.3);
      backdrop-filter: saturate(1.3);
    }
    button {
      position: relative;
      flex: 1 1 0;
      min-width: 0;
      min-height: 44px;
      padding: 0 4px;
      overflow: hidden;
      text-overflow: ellipsis;
      border: 0;
      border-radius: 22px;
      background: none;
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
      transition: color var(--neo-press);
    }
    button { display: flex; align-items: center; justify-content: center; gap: 8px; }
    button span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    button.now { color: var(--neo-accent); }
    /* A button group: as wide as its icons, each one a square you can tap. */
    :host([icon-only]) { display: inline-block; width: fit-content; max-width: 100%; justify-self: start; align-self: start; }
    :host([icon-only]) button { flex: 0 0 52px; }
    button:disabled { color: var(--neo-muted); cursor: not-allowed; text-decoration: line-through; }
    .all .track { border-style: dashed; box-shadow: none; cursor: not-allowed; }
    .all .thumb { box-shadow: none; border: 1px dashed var(--neo-edge); }
    .all button:disabled { text-decoration: none; }
    @media (forced-colors: active) {
      button[aria-checked=true] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      .held .thumb { outline: 2px solid Highlight; }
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

  /** Shows only the icons of the choices. Their labels are then read out, not shown. */
  @property({ type: Boolean, reflect: true, attribute: 'icon-only' }) iconOnly = false;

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

  /** Where the drop is while it is held. Nothing is chosen yet. */
  @state() private held: number | null = null;
  #justHeld = false;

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

  #down(event: PointerEvent): void {
    if (event.button || this.disabled || this.disabledByForm || !this.options.length) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#follow(event, true);
  }

  #follow(event: PointerEvent, first = false): void {
    if (this.held === null && !first) return;
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const part = (event.clientX - box.left) / box.width;
    const count = this.options.length;
    const at = Math.max(0, Math.min(count - 1, Math.floor((getComputedStyle(this).direction === 'rtl' ? 1 - part : part) * count)));
    // Over one that cannot be chosen it stays where it was.
    if (!optionOf(this.options[at]!).disabled) this.held = at;
  }

  #drop(keep: boolean): void {
    const at = this.held;
    if (at === null) return;
    this.held = null;
    if (!keep) return;
    // The click that follows may still mean the button where it all began.
    this.#justHeld = true;
    setTimeout(() => { this.#justHeld = false; }, 50);
    this.#pick(optionOf(this.options[at]!).value);
    if (this.shadowRoot!.activeElement) void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('button[tabindex="0"]')?.focus({ preventScroll: true }));
  }

  #click(event: MouseEvent, value: string): void {
    if (event.detail && this.#justHeld) return;
    this.#pick(value);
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
    const now = this.held ?? at;
    return html`<div class=${off ? 'all' : ''}><div class="track ${this.held === null ? '' : 'held'}" style=${styleMap({ '--count': String(Math.max(1, options.length)), '--at': String(Math.max(0, now)) })} @keydown=${this.#key}
      @pointerdown=${this.#down} @pointermove=${this.#follow} @pointerup=${() => this.#drop(true)} @pointercancel=${() => this.#drop(false)}>
      <span class="thumb" style=${styleMap({ opacity: now < 0 ? '0' : '1' })}></span>
      ${options.map((option, i) => html`<button type="button" role="radio" class=${i === now ? 'now' : ''} aria-checked=${String(i === at)} tabindex=${i === tab ? 0 : -1}
        aria-label=${this.iconOnly && option.icon ? option.label : nothing} ?disabled=${off || option.disabled} @click=${(event: MouseEvent) => this.#click(event, option.value)}>
        ${option.icon ? html`<neo-icon name=${option.icon}></neo-icon>` : nothing}${this.iconOnly && option.icon ? nothing : html`<span>${option.label}</span>`}</button>`)}
    </div></div>`;
  }
}

define('neo-segmented', NeoSegmented);

declare global {
  interface HTMLElementTagNameMap { 'neo-segmented': NeoSegmented }
}
