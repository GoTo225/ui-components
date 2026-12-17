import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { format, snap } from './format.js';
import { stepper, stepperStyles } from './parts.js';
import './segmented.js';
import type { NeoOption } from './segmented.js';
import './slider.js';
import { base, card } from './styles.js';
import { texts } from './texts.js';

/**
 * Anything that cooks: oven, hob, microwave, air fryer, kettle.
 *
 * @element neo-cooker
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoCooker extends NeoDevice {
  static override styles = [base, card, stepperStyles, css`
    .note { color: var(--neo-muted); text-align: center; overflow-wrap: anywhere; }
    neo-segmented { margin: 16px 0 6px; }
    .go { display: flex; margin-top: 8px; }
  `];

  /** How hot it should get. */
  @property({ type: Number }) temperature = 180;

  @property({ type: Number }) min = 50;
  @property({ type: Number }) max = 250;

  /** The distance between two temperatures. */
  @property({ type: Number }) step = 5;

  /** What stands behind the temperature. */
  @property() unit = '°';

  /** How it cooks, one of modes. */
  @property() mode = '';

  /** How it can cook: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) modes: NeoOption[] = [];

  /** The timer in minutes. Leave it out if it has none. */
  @property({ type: Number }) timer: number | undefined;

  /** The longest time. */
  @property({ type: Number, attribute: 'max-timer' }) maxTimer = 120;

  /** Whether it is on. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** A line below the temperature, for example "120° now". */
  @property() note = '';

  #go(by: number): void {
    const next = snap(this.temperature + by * this.step, this.min, this.max, this.step);
    if (next !== this.temperature) this.commitOnce('temperature', next);
  }

  protected override render() {
    const mode = (event: Event) => this.take('mode', event);
    const timer = (event: Event) => this.take('timer', event);
    return html`
      ${stepper({ text: format(this, this.temperature, this.unit), less: texts.colder, more: texts.warmer, first: this.temperature <= this.min, last: this.temperature >= this.max, disabled: this.disabled, go: (by) => this.#go(by) })}
      ${this.note ? html`<div class="note" aria-live="polite">${this.note}</div>` : nothing}
      ${this.modes.length > 1 ? html`<neo-segmented label=${texts.mode} .options=${this.modes} .value=${this.mode} ?disabled=${this.disabled} @input=${mode} @change=${mode}></neo-segmented>` : nothing}
      ${this.timer === undefined ? nothing : html`<neo-slider label=${texts.timer} unit=${texts.minute} .max=${this.maxTimer} step="5" .value=${this.timer} ?disabled=${this.disabled} @input=${timer} @change=${timer}></neo-slider>`}
      <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.stop : texts.start}</neo-button>`;
  }
}

define('neo-cooker', NeoCooker);

declare global {
  interface HTMLElementTagNameMap { 'neo-cooker': NeoCooker }
}
