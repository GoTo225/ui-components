import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format, snap } from './format.js';
import { optionOf, type NeoOption } from './list.js';
import './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * A faucet that pours an exact amount, or a shower. For a shower, drag up or down in the column to
 * make the water warmer or colder.
 *
 * @element neo-tap
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoTap extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .title { display: block; margin-bottom: 8px; color: var(--neo-muted); font-size: 14px; font-weight: 600; }
    neo-segmented + .title { margin-top: 16px; }
    .bar { height: 10px; margin-top: 18px; overflow: hidden; border: 1px solid var(--neo-edge); border-radius: 5px; box-shadow: var(--neo-sunk-1); }
    .bar i { display: block; height: 100%; width: calc(100% * var(--at)); background: var(--neo-water); transition: width var(--neo-move) var(--neo-ease); }
    .note { margin: 8px 0 0; overflow-wrap: anywhere; }
    .go { display: flex; margin-top: 16px; }
    .shower { display: flex; gap: 22px; }
    .column {
      position: relative;
      flex: none;
      width: 84px;
      min-height: 190px;
      overflow: hidden;
      border: 1px solid var(--neo-edge);
      border-radius: 28px;
      background: linear-gradient(#d98a3d, #b7876b 45%, #8e9dce);
      box-shadow: var(--neo-sunk-1);
      cursor: ns-resize;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .column::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 2px 3px 8px rgba(0, 0, 0, .25); pointer-events: none; }
    .grip {
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: calc((100% - 12px) * var(--at));
      height: 8px;
      border-radius: 4px;
      background: var(--neo-ground);
      box-shadow: 0 1px 4px rgba(0, 0, 0, .3);
      transition: bottom var(--neo-move) var(--neo-ease), transform var(--neo-move) var(--neo-ease);
    }
    .held .grip { transition: transform var(--neo-move) var(--neo-ease); transform: scaleX(1.12); }
    .column[aria-disabled=true] { background: none; border-style: dashed; box-shadow: none; cursor: not-allowed; }
    .side { display: flex; flex: 1; flex-direction: column; min-width: 0; }
    .side b { font-size: 44px; font-weight: 800; letter-spacing: -.04em; line-height: 1.15; font-variant-numeric: tabular-nums; }
    .shower + neo-segmented { margin-top: 16px; }
    .side .state { margin-top: 12px; color: var(--neo-muted); }
    .side .go { margin-top: auto; padding-top: 12px; }
    @media (max-width: 360px) { .column { width: 64px; } .side b { font-size: 36px; } }
    @media (forced-colors: active) { .bar i, .column { forced-color-adjust: none; background: Highlight; } }
  `];

  /** A faucet pours an amount; a shower runs at a temperature. */
  @property() kind: 'faucet' | 'shower' = 'faucet';

  /** How much a faucet pours, one of amounts. */
  @property() amount = '';

  /** What a faucet can pour: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) amounts: NeoOption[] = [];

  /** How the water comes: cold, warm or hot for a faucet, a spray for a shower. One of modes. */
  @property() mode = '';

  /** How the water can come: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) modes: NeoOption[] = [];

  /** How warm the water of a shower is. */
  @property({ type: Number }) temperature = 38;

  @property({ type: Number }) min = 30;
  @property({ type: Number }) max = 45;

  /** The distance between two temperatures. */
  @property({ type: Number }) step = .5;

  /** The water runs. */
  @property({ type: Boolean, reflect: true }) running = false;

  /** How much of the amount a faucet has poured, from 0 to 100. */
  @property({ type: Number }) progress = 0;

  /** A line about what happens, instead of the one it makes itself. */
  @property() note = '';

  @state() private held = false;
  #before = 0;

  #set(next: number): void {
    const value = snap(next, this.min, this.max, this.step);
    if (value !== this.temperature) this.commit('temperature', value, 'input');
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    this.#set(this.min + clamp((box.bottom - event.clientY) / box.height, 0, 1) * (this.max - this.min));
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.temperature;
    this.held = true;
    this.#follow(event);
  }

  #up(keep: boolean): void {
    if (!this.held) return;
    this.held = false;
    if (!keep) this.#set(this.#before);
    else if (this.temperature !== this.#before) this.commit('temperature', this.temperature, 'change');
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4, Home: -Infinity, End: Infinity }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    const before = this.temperature;
    this.#set(clamp(this.temperature + by * this.step, this.min, this.max));
    if (this.temperature !== before) this.commit('temperature', this.temperature, 'change');
  }

  #modes(label: string) {
    const mode = (event: Event) => this.take('mode', event);
    return this.modes.length > 1 ? html`<neo-segmented label=${label} .options=${this.modes} .value=${this.mode} ?disabled=${this.disabled} @input=${mode} @change=${mode}></neo-segmented>` : nothing;
  }

  #faucet() {
    const amount = (event: Event) => this.take('amount', event);
    const chosen = this.amounts.map(optionOf).find((one) => one.value === this.amount);
    const note = this.note || (this.running && chosen ? fill(texts.pouring, { value: format(this, clamp(this.progress, 0, 100), '%') }) : chosen ? fill(texts.poursExactly, { value: chosen.label }) : '');
    return html`
      ${this.amounts.length ? html`<span class="title" aria-hidden="true">${texts.amount}</span><neo-segmented label=${texts.amount} .options=${this.amounts} .value=${this.amount} ?disabled=${this.disabled || this.running} @input=${amount} @change=${amount}></neo-segmented>` : nothing}
      ${this.modes.length > 1 ? html`<span class="title" aria-hidden="true">${texts.waterKind}</span>${this.#modes(texts.waterKind)}` : nothing}
      <div class="bar" role="progressbar" aria-label=${texts.amount} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${clamp(this.progress, 0, 100)} style=${styleMap({ '--at': String(clamp(this.progress, 0, 100) / 100) })}><i></i></div>
      ${note ? html`<p class="note" aria-live="polite">${note}</p>` : nothing}
      <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.stop : texts.pour}</neo-button>`;
  }

  #shower() {
    const say = (value: number) => format(this, value, '°', value % 1 ? 1 : 0);
    const at = this.max > this.min ? clamp((this.temperature - this.min) / (this.max - this.min), 0, 1) : 0;
    return html`<div class="shower">
      <div class="column ${this.held ? 'held' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-orientation="vertical" aria-label=${[this.label, texts.waterAt].filter(Boolean).join(', ')}
        aria-disabled=${this.disabled ? 'true' : nothing} aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuenow=${clamp(this.temperature, this.min, this.max)} aria-valuetext=${say(this.temperature)}
        style=${styleMap({ '--at': String(at) })}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${() => this.#up(true)} @pointercancel=${() => this.#up(false)} @keydown=${this.#key}>
        <span class="grip"></span>
      </div>
      <div class="side">
        <span class="title" aria-hidden="true">${texts.waterAt}</span>
        <b>${say(this.temperature)}</b>
        <span class="state" aria-live="polite">${this.note || (this.running ? texts.on : texts.off)}</span>
        <neo-button class="go" variant=${this.running ? 'default' : 'primary'} ?disabled=${this.disabled} @click=${() => this.commitOnce('running', !this.running)}>${this.running ? texts.turnOff : texts.turnOn}</neo-button>
      </div>
    </div>
    ${this.#modes(texts.spray)}`;
  }

  protected override render() {
    return this.kind === 'shower' ? this.#shower() : this.#faucet();
  }
}

define('neo-tap', NeoTap);

declare global {
  interface HTMLElementTagNameMap { 'neo-tap': NeoTap }
}
