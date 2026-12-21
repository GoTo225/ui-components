import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { format, snap } from './format.js';
import { Hold } from './hold.js';
import './icon.js';
import { optionOf } from './list.js';
import { chooser, chooserStyles, sayStyles, stepper, stepperStyles } from './parts.js';
import './segmented.js';
import type { NeoOption } from './list.js';
import './slider.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** What is usual for each kind. Every value can be set on its own as well. */
const KINDS = {
  oven: { min: 50, max: 250, step: 5, unit: '°', maxTimer: 120, timerStep: 5 },
  fryer: { min: 80, max: 200, step: 5, unit: '°', maxTimer: 60, timerStep: 1 },
  microwave: { min: 100, max: 1000, step: 100, unit: 'W', maxTimer: 30, timerStep: 1 },
  kettle: { min: 40, max: 100, step: 5, unit: '°', maxTimer: 60, timerStep: 5 },
  waterbath: { min: 40, max: 90, step: .5, unit: '°', maxTimer: 720, timerStep: 10 },
  multicooker: { min: 30, max: 200, step: 5, unit: '°', maxTimer: 240, timerStep: 5 },
  yogurt: { min: 30, max: 50, step: 1, unit: '°', maxTimer: 720, timerStep: 30 },
  dehydrator: { min: 35, max: 75, step: 5, unit: '°', maxTimer: 1440, timerStep: 30 },
  grill: { min: 100, max: 300, step: 10, unit: '°', maxTimer: 60, timerStep: 1 },
};

/**
 * Anything that cooks: oven, microwave, air fryer, kettle, sous vide, multicooker, pressure cooker,
 * yogurt maker, dehydrator, grill. A multicooker chooses its programme from a list; a pressure
 * cooker sets its pressure instead of a temperature, and lets the steam out only while held.
 *
 * @element neo-cooker
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 * @fires {CustomEvent<void>} neo-release - The user held the button to let the steam out
 */
export class NeoCooker extends NeoDevice {
  static override styles = [base, card, innerFocus, chooserStyles, sayStyles, stepperStyles, css`
    .chooser { margin-bottom: 16px; }
    .steam { display: flex; align-items: center; gap: 16px; margin-top: 16px; }
    .vent {
      display: grid;
      flex: none;
      place-items: center;
      position: relative;
      width: 64px;
      height: 64px;
      padding: 0;
      overflow: hidden;
      border: 1px solid transparent;
      border-radius: 50%;
      background: var(--neo-ground);
      box-shadow: var(--neo-raised-2);
      cursor: pointer;
      touch-action: none;
      -webkit-touch-callout: none;
      transition: box-shadow var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
    }
    .vent:active { transform: scale(.96); box-shadow: var(--neo-sunk-1); }
    .vent:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .vent neo-icon { position: relative; width: 26px; height: 26px; }
    .vent .sweep { position: absolute; inset: 0; background: color-mix(in srgb, var(--neo-accent) 30%, transparent); transform: scaleY(0); transform-origin: bottom; }
    .vent.holding .sweep { transform: scaleY(1); transition: transform 650ms linear; }
    .say b { font-size: 17px; }
    .note { color: var(--neo-muted); text-align: center; overflow-wrap: anywhere; }
    neo-segmented { margin: 16px 0 6px; }
    .go { display: flex; margin-top: 8px; }
    .stepper + neo-slider, .stepper + .go { margin-top: 16px; }
  `];

  /** What it is. It brings the usual range, steps and unit, and the word on the button. */
  @property() kind: 'oven' | 'fryer' | 'microwave' | 'kettle' | 'waterbath' | 'multicooker' | 'yogurt' | 'dehydrator' | 'grill' = 'oven';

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

  /** The chosen programme of a multicooker, one of programmes. */
  @property() programme = '';

  /** The programmes of a multicooker: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) programmes: NeoOption[] = [];

  /** The pressure of a pressure cooker, one of pressures. It is set instead of the temperature. */
  @property() pressure = '';

  /** The pressures it can cook at, from low to high: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) pressures: NeoOption[] = [];

  /** It is under pressure and its lid is locked. Then it can let the steam out. */
  @property({ type: Boolean, reflect: true }) pressurised = false;

  readonly #hold = new Hold(this, () => this.dispatchEvent(new CustomEvent<void>('neo-release', { bubbles: true, composed: true })), () => !this.disabled && this.pressurised);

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

  #pressure(by: number): void {
    const values = this.pressures.map((one) => optionOf(one).value);
    const next = values[Math.max(0, Math.min(values.length - 1, values.indexOf(this.pressure) + by))];
    if (next !== undefined && next !== this.pressure) this.commitOnce('pressure', next);
  }

  #top() {
    const { min, max, step, unit } = this.#usual;
    if (this.pressures.length) {
      const options = this.pressures.map(optionOf);
      const at = options.findIndex((one) => one.value === this.pressure);
      return html`<div class="stepper" role="group" aria-label=${texts.pressure}>
        <neo-button icon-only aria-label=${texts.lessPressure} ?disabled=${this.disabled || at <= 0} @click=${() => this.#pressure(-1)}><neo-icon name="minus"></neo-icon></neo-button>
        <b aria-live="polite">${options[at]?.label ?? ''}</b>
        <neo-button icon-only aria-label=${texts.morePressure} ?disabled=${this.disabled || at >= options.length - 1} @click=${() => this.#pressure(1)}><neo-icon name="plus"></neo-icon></neo-button>
      </div>`;
    }
    const hot = this.kind !== 'microwave';
    return stepper({ text: format(this, this.temperature, unit, step % 1 ? 1 : undefined), less: hot ? texts.colder : texts.less, more: hot ? texts.warmer : texts.more, first: this.temperature <= min, last: this.temperature >= max, disabled: this.disabled, go: (by) => this.#go(by) });
  }

  protected override render() {
    const mode = (event: Event) => this.take('mode', event);
    const hold = this.#hold;
    const timer = (event: Event) => this.take('timer', event);
    const { maxTimer, timerStep } = this.#usual;
    return html`
      ${this.programmes.length ? chooser({ label: texts.programme, options: this.programmes, value: this.programme, disabled: this.disabled || this.running, pick: (value) => this.commitOnce('programme', value) }) : nothing}
      ${this.#top()}
      ${this.note ? html`<div class="note" aria-live="polite">${this.note}</div>` : nothing}
      ${this.modes.length > 1 ? html`<neo-segmented label=${texts.mode} .options=${this.modes} .value=${this.mode} ?disabled=${this.disabled} @input=${mode} @change=${mode}></neo-segmented>` : nothing}
      ${this.timer === undefined ? nothing : html`<neo-slider label=${texts.timer} unit=${texts.minute} .max=${maxTimer} .step=${timerStep} .value=${this.timer} ?disabled=${this.disabled} @input=${timer} @change=${timer}></neo-slider>`}
      ${this.pressurised ? html`<div class="steam">
        <button type="button" class="vent ${hold.holding ? 'holding' : ''}" aria-label=${texts.releaseSteam} aria-describedby="steam" ?disabled=${this.disabled}
          @pointerdown=${hold.down} @pointerup=${hold.stop} @pointerleave=${hold.stop} @pointercancel=${hold.stop} @click=${hold.click}
          @keydown=${hold.keydown} @keyup=${hold.stop} @blur=${hold.blur} @contextmenu=${(event: Event) => event.preventDefault()}><i class="sweep" aria-hidden="true"></i><neo-icon name="wind"></neo-icon></button>
        <div class="say" id="steam"><b>${texts.underPressure}</b><span>${texts.holdToRelease}</span></div>
      </div>` : nothing}
      <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.stop : this.kind === 'kettle' ? texts.heatUp : texts.start}</neo-button>`;
  }
}

define('neo-cooker', NeoCooker);

declare global {
  interface HTMLElementTagNameMap { 'neo-cooker': NeoCooker }
}
