import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { optionOf, type NeoOption } from './list.js';
import { sayStyles } from './parts.js';
import './segmented.js';
import './slider.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A blender or a stand mixer. Choose a programme and a speed, then start it. The round button
 * pulses for as long as it is held, as the pulse button on the machine does.
 *
 * @element neo-mixer
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoMixer extends NeoDevice {
  static override styles = [base, card, innerFocus, sayStyles, css`
    neo-segmented { margin-bottom: 16px; }
    .row { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 14px; }
    .say b { font-size: 18px; }
    .pulse {
      display: grid;
      flex: none;
      place-items: center;
      width: 104px;
      height: 104px;
      padding: 8px;
      border: 1px solid transparent;
      border-radius: 50%;
      background: var(--neo-ground);
      font-size: 15px;
      font-weight: 800;
      line-height: 1.25;
      text-align: center;
      box-shadow: var(--neo-raised-2);
      cursor: pointer;
      touch-action: none;
      -webkit-touch-callout: none;
      transition: box-shadow var(--neo-press) var(--neo-ease), transform var(--neo-press) var(--neo-ease), color var(--neo-press);
    }
    .pulse[aria-pressed=true] { transform: scale(.96); box-shadow: var(--neo-sunk-2); color: var(--neo-accent); }
    @media (prefers-reduced-motion: no-preference) {
      .pulse[aria-pressed=true] { animation: buzz .12s linear infinite; }
      @keyframes buzz { 50% { transform: scale(.955) translateX(.6px); } }
    }
    .pulse:disabled { transform: none; border: 1px dashed var(--neo-edge); box-shadow: none; color: var(--neo-muted); cursor: not-allowed; }
    .go { display: flex; margin-top: 16px; }
    @media (forced-colors: active) { .pulse { border-color: ButtonText; } }
  `];

  /** Its programmes: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) programmes: NeoOption[] = [];

  /** The chosen programme, one of programmes. */
  @property() programme = '';

  /** How fast, from 1 to speeds. */
  @property({ type: Number }) speed = 5;

  /** How many speeds there are. */
  @property({ type: Number }) speeds = 10;

  /** It runs the programme now. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** It pulses now, while the round button is held. */
  @property({ type: Boolean, reflect: true }) pulsing = false;

  /** A line below its state, for example "60 s". */
  @property() note = '';

  #pulse(on: boolean): void {
    if (on === this.pulsing || (on && (this.disabled || this.running))) return;
    this.commitOnce('pulsing', on);
  }

  protected override render() {
    const programme = (event: Event) => this.take('programme', event);
    const speed = (event: Event) => this.take('speed', event);
    const chosen = this.programmes.map(optionOf).find((one) => one.value === this.programme);
    const status = this.pulsing ? texts.pulsing : this.running ? texts.running : texts.ready;
    const note = this.note || chosen?.label || '';
    return html`
      ${this.programmes.length > 1 ? html`<neo-segmented label=${texts.programme} .options=${this.programmes} .value=${this.programme} ?disabled=${this.disabled || this.running} @input=${programme} @change=${programme}></neo-segmented>` : nothing}
      <neo-slider label=${texts.speed} min="1" .max=${this.speeds} .value=${this.speed} ?disabled=${this.disabled} @input=${speed} @change=${speed}></neo-slider>
      <div class="row">
        <div class="say" aria-live="polite"><b>${status}</b>${note ? html`<span>${note}</span>` : nothing}</div>
        <button type="button" class="pulse" aria-pressed=${String(this.pulsing)} ?disabled=${this.disabled || this.running}
          @pointerdown=${(event: PointerEvent) => { if (!event.button) { (event.currentTarget as Element).setPointerCapture(event.pointerId); this.#pulse(true); } }}
          @pointerup=${() => this.#pulse(false)} @pointercancel=${() => this.#pulse(false)} @lostpointercapture=${() => this.#pulse(false)}
          @keydown=${(event: KeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); if (!event.repeat) this.#pulse(true); } }}
          @keyup=${() => this.#pulse(false)} @blur=${() => this.#pulse(false)} @contextmenu=${(event: Event) => event.preventDefault()}>${texts.holdToPulse}</button>
      </div>
      <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled || this.pulsing} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.stop : chosen ? fill(texts.startThis, { name: chosen.label }) : texts.start}</neo-button>`;
  }
}

define('neo-mixer', NeoMixer);

declare global {
  interface HTMLElementTagNameMap { 'neo-mixer': NeoMixer }
}
