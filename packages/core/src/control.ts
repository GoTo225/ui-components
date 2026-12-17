import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr, setRole } from './aria.js';

/**
 * Base for controls that take part in forms.
 *
 * The element itself carries role, state and focus. That way an aria-label on it,
 * a <label for> and a <fieldset disabled> all work as they do for native controls.
 */
export abstract class NeoControl extends LitElement {
  static readonly formAssociated = true;

  protected readonly internals: ElementInternals = this.attachInternals();

  /** Turns the control off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  protected abstract readonly controlRole: string;

  #disabledByForm = false;
  #ownTabIndex = false;

  constructor() {
    super();
    // Registered first, so a disabled control also stays silent for the app's own listeners.
    this.addEventListener('click', (event) => {
      if (!this.inactive) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    });
    this.addEventListener('keydown', (event) => {
      if (event.key === ' ' && event.target === this) event.preventDefault();
    });
    this.addEventListener('keyup', (event) => {
      if (event.key === ' ' && event.target === this) this.click();
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, this.controlRole);
  }

  /** True if the control or a fieldset around it is disabled. */
  protected get inactive(): boolean {
    return this.disabled || this.#disabledByForm;
  }

  /** The form this control belongs to. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  formDisabledCallback(disabled: boolean): void {
    this.#disabledByForm = disabled;
    this.requestUpdate();
  }

  protected override updated(): void {
    setAttr(this, 'aria-disabled', this.inactive ? 'true' : null);
    if (this.inactive) {
      if (this.#ownTabIndex) this.removeAttribute('tabindex');
      this.#ownTabIndex = false;
    } else if (!this.hasAttribute('tabindex')) {
      this.#ownTabIndex = true;
      this.setAttribute('tabindex', '0');
    }
  }
}
