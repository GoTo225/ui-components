import { css, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import './slider.js';
import type { NeoSlider } from './slider.js';
import { base, card, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** A colour the lamp can have. */
export interface NeoLightColor {
  name: string;
  color: string;
}

const COLORS: NeoLightColor[] = [
  { name: 'Warm white', color: '#FFC873' },
  { name: 'White', color: '#FFEFD2' },
  { name: 'Cool white', color: '#D5E6FF' },
  { name: 'Amber', color: '#F08A4B' },
  { name: 'Rose', color: '#E8709A' },
  { name: 'Violet', color: '#9A86F0' },
  { name: 'Green', color: '#62CB90' },
];

/**
 * A lamp with brightness and colour. A tap on the bulb switches it.
 *
 * @element neo-light
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoLight extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .well {
      display: grid;
      place-items: center;
      padding: 20px 0 14px;
      border-radius: 24px;
      box-shadow: var(--neo-sunk-2);
      background: radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--c) calc(95% * var(--glow)), transparent), color-mix(in srgb, var(--c) calc(30% * var(--glow)), transparent) 72%);
    }
    .bulb { width: 150px; height: 196px; padding: 0; border: 0; border-radius: 40px; background: none; cursor: pointer; transition: transform var(--neo-move) var(--neo-ease); }
    .bulb:active { transform: scale(.975); transition-duration: var(--neo-press); }
    .bulb:disabled { cursor: not-allowed; transform: none; }
    svg { display: block; width: 100%; height: 100%; }
    .glass-bulb { fill: var(--neo-ground); stroke: var(--neo-edge); stroke-width: 2; transition: fill var(--neo-move); }
    .on .glass-bulb { fill: color-mix(in srgb, var(--c) calc(45% + 55% * var(--glow)), var(--neo-ground)); }
    .wire { fill: none; stroke: var(--neo-edge); stroke-width: 3; stroke-linejoin: round; }
    .on .wire { stroke: #7A4A10; }
    .socket { fill: var(--neo-edge); }
    neo-slider { margin-top: 18px; }
    .colors { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 12px; }
    .colors button { display: grid; flex: 1 1 38px; max-width: 60px; place-items: center; height: 48px; padding: 0; border: 0; border-radius: 14px; background: none; cursor: pointer; }
    .colors span { width: 34px; height: 34px; border: 1px solid var(--neo-edge); border-radius: 50%; background: var(--c); transition: transform var(--neo-move) var(--neo-pop); }
    .colors [aria-checked=true] span { outline: 3px solid var(--neo-accent); outline-offset: 2px; }
    .colors button:active span { transform: scale(.9); transition-duration: var(--neo-press); }
    .colors button:disabled { cursor: not-allowed; opacity: .5; }
    @media (forced-colors: active) { .colors span { forced-color-adjust: none; } }
  `];

  /** Whether it is on. */
  @property({ type: Boolean, reflect: true }) on = false;

  /** How bright, from 1 to 100. */
  @property({ type: Number }) brightness = 100;

  /** The colour of the light, any CSS colour. */
  @property() color = '#FFC873';

  /** The colours to choose from: a list of { name, color }. An empty list hides them. As an attribute it is JSON. */
  @property({ type: Array }) colors: NeoLightColor[] = COLORS;

  #bright(event: Event, type: 'input' | 'change'): void {
    // Turning it up is also a way to switch it on.
    if (!this.on) this.commitOnce('on', true, event);
    this.commit('brightness', (event.target as NeoSlider).value, type, event);
  }

  #color(color: string): void {
    if (!this.on) this.commitOnce('on', true);
    if (color !== this.color) this.commitOnce('color', color);
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    const buttons = [...this.renderRoot.querySelectorAll<HTMLButtonElement>('.colors button')];
    const next = buttons.at((buttons.indexOf(event.target as HTMLButtonElement) + by) % buttons.length);
    next?.focus();
    next?.click();
  }

  protected override render() {
    const chosen = this.colors.findIndex((one) => one.color.toLowerCase() === this.color.toLowerCase());
    return html`
      <div class="well ${this.on ? 'on' : ''}" style=${styleMap({ '--c': this.color, '--glow': this.on ? String(this.brightness / 100) : '0' })}>
        <button type="button" class="bulb" aria-label=${this.label || texts.on} aria-pressed=${String(this.on)} ?disabled=${this.disabled} @click=${() => this.commitOnce('on', !this.on)}>
          <svg aria-hidden="true" viewBox="0 0 150 196">
            <path class="glass-bulb" d="M75 10c34 0 60 26 60 59 0 24-13 37-22 50-6 8-8 14-9 21H46c-1-7-3-13-9-21C28 106 15 93 15 69c0-33 26-59 60-59z"></path>
            <path class="wire" d="M58 138V96l-9-16 13 8 13-12 13 12 13-8-9 16v42"></path>
            <path d="M34 62c3-17 14-27 28-31" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"></path>
            <path class="socket" d="M52.5 144h45a5.5 5.5 0 0 1 0 11h-45a5.5 5.5 0 0 1 0-11zM54.5 159h41a5.5 5.5 0 0 1 0 11h-41a5.5 5.5 0 0 1 0-11zM56 174h38l-8 13H64z"></path>
          </svg>
        </button>
      </div>
      <neo-slider label=${texts.brightness} unit="%" min="1" .value=${this.brightness} ?disabled=${this.disabled}
        @input=${(event: Event) => this.#bright(event, 'input')} @change=${(event: Event) => this.#bright(event, 'change')}></neo-slider>
      ${this.colors.length ? html`<div class="colors" role="radiogroup" aria-label=${texts.colour} @keydown=${this.#key}>${this.colors.map((one, i) => html`
        <button type="button" role="radio" aria-label=${one.name} aria-checked=${String(i === chosen)} tabindex=${i === Math.max(0, chosen) ? 0 : -1} ?disabled=${this.disabled}
          style=${styleMap({ '--c': one.color })} @click=${() => this.#color(one.color)}><span></span></button>`)}</div>` : nothing}`;
  }
}

define('neo-light', NeoLight);

declare global {
  interface HTMLElementTagNameMap { 'neo-light': NeoLight }
}
