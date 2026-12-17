import { css, html } from 'lit';
import { property, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { setAttr } from './aria.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import { base, focusRing } from './styles.js';

/**
 * Turns one thing on or off, at once.
 *
 * @element neo-switch
 * @slot - The label
 * @fires {Event} input - The user switched it
 * @fires {Event} change - The user switched it
 */
export class NeoSwitch extends NeoControl {
  static override styles = [base, focusRing, css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      min-height: 44px;
      border-radius: 18px;
      color: var(--neo-ink);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
    }
    .track {
      position: relative;
      flex: none;
      width: 64px;
      height: 36px;
      margin-inline-start: auto;
      border: 1px solid var(--neo-edge);
      border-radius: 18px;
      background: var(--neo-ground);
      box-shadow: var(--neo-sunk-1);
      transition: background-color var(--neo-move), border-color var(--neo-move), box-shadow var(--neo-move) var(--neo-ease);
    }
    .knob {
      position: absolute;
      inset-inline-start: 4px;
      top: 4px;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--neo-ground);
      box-shadow: 1px 1px 4px rgba(0, 0, 0, .45);
      transition: transform var(--neo-move) var(--neo-pop);
    }
    .on {
      background: var(--neo-accent);
      box-shadow: var(--neo-none), var(--neo-none), inset 2px 2px 5px rgba(0, 0, 0, .35), var(--neo-none-in);
    }
    .on .knob { transform: translateX(28px); }
    :host(:dir(rtl)) .on .knob { transform: translateX(-28px); }
    .anchor { position: absolute; left: 50%; bottom: 0; outline: none; }
    .inactive { border-style: dashed; background: transparent; box-shadow: none; }
    .inactive .knob { background: var(--neo-edge); box-shadow: none; }
    :host(:state(inactive)) { color: var(--neo-muted); cursor: not-allowed; }
    @media (forced-colors: active) {
      .knob { background: ButtonText; }
      .on { forced-color-adjust: none; background: Highlight; }
      .on .knob { background: HighlightText; }
    }
  `];

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  #checked = false;
  #value = 'on';
  #required = false;
  #complained = false;

  @query('.anchor') private anchor!: HTMLElement | null;

  /** Whether it is on. The attribute is the starting value, as for a native checkbox. */
  @property({ type: Boolean })
  get checked(): boolean { return this.#checked; }
  set checked(next: boolean) {
    const old = this.#checked;
    this.#checked = !!next;
    this.#sync();
    this.requestUpdate('checked', old);
  }

  /** What form data holds while it is on. */
  @property()
  get value(): string { return this.#value; }
  set value(next: string) {
    const old = this.#value;
    this.#value = next ?? 'on';
    this.#sync();
    this.requestUpdate('value', old);
  }

  /** The form can only be sent while it is on. */
  @property({ type: Boolean })
  get required(): boolean { return this.#required; }
  set required(next: boolean) {
    const old = this.#required;
    this.#required = !!next;
    this.#sync();
    this.requestUpdate('required', old);
  }

  protected readonly controlRole = 'switch';

  constructor() {
    super();
    this.#sync();
    this.addEventListener('invalid', () => { this.#complained = true; });
    this.addEventListener('click', () => {
      this.checked = !this.checked;
      this.#dropComplaint();
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  // Runs at once, not with the next render: a change handler may read the form straight away.
  #sync(): void {
    this.internals.setFormValue(this.#checked ? this.#value : null);
    if (this.#required && !this.#checked) this.internals.setValidity({ valueMissing: true }, missingText(), this.anchor ?? undefined);
    else this.internals.setValidity({});
  }

  // Firefox keeps its message open after the switch became valid, on top of whatever is below.
  // It closes when focus leaves.
  #dropComplaint(): void {
    if (!this.#complained || !this.validity.valid) return;
    this.#complained = false;
    if (!this.matches(':focus')) return;
    this.blur();
    this.focus({ preventScroll: true });
  }

  get validity(): ValidityState { return this.internals.validity; }
  get validationMessage(): string { return this.internals.validationMessage; }
  checkValidity(): boolean { return this.internals.checkValidity(); }
  reportValidity(): boolean { return this.internals.reportValidity(); }

  formResetCallback(): void {
    this.checked = this.hasAttribute('checked');
  }

  formStateRestoreCallback(state: string | null): void {
    this.checked = state !== null;
  }

  protected override firstUpdated(): void {
    // WebKit puts its message inside the element it belongs to. Without an anchor
    // of its own that is the switch, and the message replaces everything in it.
    // It also insists that the anchor can take focus, so that hands it on.
    this.#sync();
  }

  protected override updated(): void {
    super.updated();
    setAttr(this, 'aria-checked', String(this.checked));
    setAttr(this, 'aria-required', this.required ? 'true' : null);
    if (this.inactive) this.internals.states.add('inactive');
    else this.internals.states.delete('inactive');
  }

  protected override render() {
    const classes = { track: true, on: this.checked, inactive: this.inactive };
    return html`<slot></slot><span class=${classMap(classes)}><span class="knob"></span><span class="anchor" tabindex="-1" @focus=${() => this.focus({ preventScroll: true })}></span></span>`;
  }
}

let missing = '';
/** The browser's own wording, in the user's language. */
function missingText(): string {
  if (!missing) {
    const probe = document.createElement('input');
    probe.type = 'checkbox';
    probe.required = true;
    missing = probe.validationMessage || 'Turn this on to continue.';
  }
  return missing;
}

define('neo-switch', NeoSwitch);

declare global {
  interface HTMLElementTagNameMap { 'neo-switch': NeoSwitch }
}
