import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { setLabel, setRole } from './aria.js';

/** Says which property the user changed, and to what. */
export interface NeoChangeDetail {
  property: string;
  value: unknown;
}

/** Base for components made of several controls, such as a thermostat. */
export abstract class NeoDevice extends LitElement {
  /** What it is called, for example "Ceiling light". */
  @property() label = '';

  /** Turns all its controls off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /** Without its own raised card, for use inside another one. */
  @property({ type: Boolean, reflect: true }) flat = false;

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  protected override updated(): void {
    setLabel(this, this.label);
  }

  /**
   * Takes over what an inner control reports. The inner event stays inside, so that the app
   * hears exactly one, from this element.
   */
  protected commit(property: string & keyof this, value: unknown, type: 'input' | 'change', inner?: Event): void {
    inner?.stopPropagation();
    if (this.disabled) return;
    (this as unknown as Record<string, unknown>)[property] = value;
    this.dispatchEvent(new CustomEvent<NeoChangeDetail>(type, { detail: { property, value }, bubbles: true, composed: type === 'input' }));
  }

  /** Takes over the value of an inner slider, switch or choice. Use it for both its events. */
  protected take(property: string & keyof this, event: Event): void {
    const control = event.target as { checked?: boolean; value?: unknown };
    this.commit(property, control.checked ?? control.value, event.type as 'input' | 'change', event);
  }

  /** For controls that report once: input and change together, as native ones do. */
  protected commitOnce(property: string & keyof this, value: unknown, inner?: Event): void {
    this.commit(property, value, 'input', inner);
    this.commit(property, value, 'change', inner);
  }
}
