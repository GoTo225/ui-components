import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, digitsOf, format } from './format.js';
import { stepper, stepperStyles } from './parts.js';
import { base, card } from './styles.js';
import { texts } from './texts.js';

/**
 * Gives out portions: pet feeder, water or soap dispenser. Set busy while it works.
 *
 * @element neo-dispenser
 * @fires {CustomEvent<NeoChangeDetail>} input - The user changed something
 * @fires {CustomEvent<NeoChangeDetail>} change - The user changed something. The detail says what
 * @fires {CustomEvent<void>} neo-dispense - The user wants the chosen amount now
 */
export class NeoDispenser extends NeoDevice {
  static override styles = [base, card, stepperStyles, css`
    .unit { margin: 4px 0 16px; color: var(--neo-muted); text-align: center; }
    .go { display: flex; }
    .note { margin-top: 14px; font-size: 15px; overflow-wrap: anywhere; }
  `];

  /** How many portions. */
  @property({ type: Number }) amount = 1;

  @property({ type: Number }) min = 1;
  @property({ type: Number }) max = 10;

  /** How much one portion is, for example 12. Shown for all of them together. */
  @property({ type: Number }) portion: number | undefined;

  /** The unit of a portion. */
  @property() unit = 'g';

  /** The words on the button, for example "Feed now". */
  @property() action = '';

  /** A line below, for example when it last ran. */
  @property() note = '';

  /** It is working. */
  @property({ type: Boolean, reflect: true }) busy = false;

  protected override render() {
    const all = this.portion === undefined ? '' : format(this, this.amount * this.portion, this.unit, digitsOf(this.portion));
    return html`
      ${stepper({ text: format(this, this.amount), less: texts.less, more: texts.more, first: this.amount <= this.min, last: this.amount >= this.max, disabled: this.disabled, go: (by) => this.commitOnce('amount', clamp(this.amount + by, this.min, this.max)) })}
      <div class="unit">${[texts.portions, all].filter(Boolean).join(', ')}</div>
      <neo-button class="go" variant="primary" ?disabled=${this.disabled || this.busy} @click=${() => this.dispatchEvent(new CustomEvent<void>('neo-dispense', { bubbles: true, composed: true }))}>${this.busy ? texts.working : this.action || texts.dispense}</neo-button>
      <div aria-live="polite">${this.note ? html`<div class="note">${this.note}</div>` : nothing}</div>`;
  }
}

define('neo-dispenser', NeoDispenser);

declare global {
  interface HTMLElementTagNameMap { 'neo-dispenser': NeoDispenser }
}
