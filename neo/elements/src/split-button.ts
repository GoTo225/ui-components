import { LitElement, css, html } from 'lit';
import { property, state } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import './icon.js';
import { optionOf, type NeoOption } from './list.js';
import './menu-item.js';
import './menu.js';
import { base } from './styles.js';
import { texts } from './texts.js';

/**
 * The usual action, with others of its kind behind the arrow. A click on the button itself is an ordinary click.
 *
 * @element neo-split-button
 * @slot - The label
 * @fires {CustomEvent<NeoSelectDetail>} neo-select - One of the others was chosen
 */
export class NeoSplitButton extends LitElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [base, css`
    :host { display: inline-flex; vertical-align: middle; max-width: 100%; }
    .both { display: flex; min-width: 0; border-radius: var(--neo-radius); box-shadow: var(--neo-raised-1); }
    /* One shadow for both halves. */
    neo-button { --neo-raised-1: 0 0 0 transparent; --neo-raised-2: 0 0 0 transparent; }
    .main { flex: 1; min-width: 0; border-start-end-radius: 0; border-end-end-radius: 0; }
    .other { border-start-start-radius: 0; border-end-start-radius: 0; }
    neo-menu { border-inline-start: 1px solid var(--line); }
    .both { --line: var(--neo-shade); }
    .primary { --line: color-mix(in srgb, var(--neo-on-accent) 45%, transparent); background: var(--neo-accent); }
    .inactive { box-shadow: none; background: none; --line: transparent; }
    neo-icon { transition: transform var(--neo-move) var(--neo-ease); }
    .open neo-icon { transform: rotate(180deg); }
  `];

  readonly #internals = this.attachInternals();

  /** The others: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) options: NeoOption[] = [];

  /** How much the button stands out. */
  @property() variant: 'default' | 'primary' = 'default';

  /** What the button itself does in a form. */
  @property() type: 'button' | 'submit' = 'button';

  /** What the arrow says to those who do not see it, for example "More ways to save". */
  @property({ attribute: 'more-label' }) moreLabel = '';

  /** Turns both off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private disabledByForm = false;
  @state() private open = false;

  get form(): HTMLFormElement | null { return this.#internals.form; }
  formDisabledCallback(disabled: boolean): void { this.disabledByForm = disabled; }

  constructor() {
    super();
    this.addEventListener('click', (event) => {
      // Waits for the app's listeners, which may cancel the click.
      setTimeout(() => { if (!event.defaultPrevented && this.type === 'submit') this.form?.requestSubmit(); });
    });
  }

  protected override render() {
    const off = this.disabled || this.disabledByForm;
    const stop = (event: Event) => event.stopPropagation();
    return html`<div class="both ${this.variant === 'primary' ? 'primary' : ''} ${off ? 'inactive' : ''} ${this.open ? 'open' : ''}">
      <neo-button class="main" variant=${this.variant} ?disabled=${off}><slot></slot></neo-button>
      <neo-menu align="end" @click=${stop} @neo-open=${(event: Event) => { stop(event); this.open = true; }} @neo-close=${(event: Event) => { stop(event); this.open = false; }}>
        <neo-button class="other" slot="trigger" icon-only variant=${this.variant} aria-label=${this.moreLabel || texts.more} ?disabled=${off}><neo-icon name="down"></neo-icon></neo-button>
        ${this.options.map(optionOf).map((one) => html`<neo-menu-item value=${one.value} ?disabled=${one.disabled}>${one.label}</neo-menu-item>`)}
      </neo-menu>
    </div>`;
  }
}

define('neo-split-button', NeoSplitButton);

declare global {
  interface HTMLElementTagNameMap { 'neo-split-button': NeoSplitButton }
}
