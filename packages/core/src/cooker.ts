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

/** What is usual for each kind. Every value can be set on its own as well. */
const KINDS = {
  oven: { min: 50, max: 250, step: 5, unit: '°', maxTimer: 120, timerStep: 5 },
  fryer: { min: 80, max: 200, step: 5, unit: '°', maxTimer: 60, timerStep: 1 },
  microwave: { min: 100, max: 1000, step: 100, unit: 'W', maxTimer: 30, timerStep: 1 },
  kettle: { min: 40, max: 100, step: 5, unit: '°', maxTimer: 60, timerStep: 5 },
  waterbath: { min: 40, max: 90, step: .5, unit: '°', maxTimer: 720, timerStep: 10 },
};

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
    .stepper + neo-slider, .stepper + .go { margin-top: 16px; }
  `];

  /** What it is. It brings the usual range, steps and unit, and the word on the button. */
  @property() kind: 'oven' | 'fryer' | 'microwave' | 'kettle' | 'waterbath' = 'oven';

  /** How hot it should get, or the watts of a microwave. */
  @property({ type: Number }) temperature = 180;

  /** The lowest temperature. Without it, what is usual for its kind. */
  @property({ type: Number }) min: number | undefined;

  /** The highest temperature. Without it, what is usual for its kind. */
  @property({ type: Number }) max: number | undefined;

  /** The distance between two temperatures. Without it, what is usual for its kind. */
  @property({ type: Number }) step: number | undefined;

  /** What stands behind the temperature. Without it, what is usual for its kind. */
  @property() unit: string | undefined;

  /** How it cooks, one of modes. */
  @property() mode = '';

  /** How it can cook: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) modes: NeoOption[] = [];

  /** The timer in minutes. Leave it out if it has none. */
  @property({ type: Number }) timer: number | undefined;

  /** The longest time. Without it, what is usual for its kind. */
  @property({ type: Number, attribute: 'max-timer' }) maxTimer: number | undefined;

  /** Whether it is on. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** A line below the temperature, for example "120° now". */
  @property() note = '';

  get #usual() {
    const usual = KINDS[this.kind] ?? KINDS.oven;
    return {
      ...usual,
      min: this.min ?? usual.min,
      max: this.max ?? usual.max,
      step: this.step ?? usual.step,
      unit: this.unit ?? usual.unit,
      maxTimer: this.maxTimer ?? usual.maxTimer,
    };
  }

  #go(by: number): void {
    const { min, max, step } = this.#usual;
    const next = snap(this.temperature + by * step, min, max, step);
    if (next !== this.temperature) this.commitOnce('temperature', next);
  }

  protected override render() {
    const mode = (event: Event) => this.take('mode', event);
    const timer = (event: Event) => this.take('timer', event);
    const { min, max, step, unit, maxTimer, timerStep } = this.#usual;
    const hot = this.kind !== 'microwave';
    return html`
      ${stepper({ text: format(this, this.temperature, unit, step % 1 ? 1 : undefined), less: hot ? texts.colder : texts.less, more: hot ? texts.warmer : texts.more, first: this.temperature <= min, last: this.temperature >= max, disabled: this.disabled, go: (by) => this.#go(by) })}
      ${this.note ? html`<div class="note" aria-live="polite">${this.note}</div>` : nothing}
      ${this.modes.length > 1 ? html`<neo-segmented label=${texts.mode} .options=${this.modes} .value=${this.mode} ?disabled=${this.disabled} @input=${mode} @change=${mode}></neo-segmented>` : nothing}
      ${this.timer === undefined ? nothing : html`<neo-slider label=${texts.timer} unit=${texts.minute} .max=${maxTimer} .step=${timerStep} .value=${this.timer} ?disabled=${this.disabled} @input=${timer} @change=${timer}></neo-slider>`}
      <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.stop : this.kind === 'kettle' ? texts.heatUp : texts.start}</neo-button>`;
  }
}

define('neo-cooker', NeoCooker);

declare global {
  interface HTMLElementTagNameMap { 'neo-cooker': NeoCooker }
}
