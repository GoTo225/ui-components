import { css, html } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { setAttr } from './aria.js';
import { NeoControl } from './control.js';

/** Where the browser puts its message. See firstUpdated. */
export const anchorStyles = css`.anchor { position: absolute; left: 50%; bottom: 0; outline: none; }`;

/** Base for what is either on or off: switch and checkbox. They only differ in their looks. */
export abstract class NeoCheck extends NeoControl {
  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  #checked = false;
  #value = 'on';
  #required = false;
  @state() protected complained = false;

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

  constructor() {
    super();
    this.#sync();
    this.addEventListener('invalid', () => { this.complained = true; });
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
    if (!this.complained || !this.validity.valid) return;
    this.complained = false;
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

  protected anchorPoint() {
    return html`<span class="anchor" tabindex="-1" @focus=${() => this.focus({ preventScroll: true })}></span>`;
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
