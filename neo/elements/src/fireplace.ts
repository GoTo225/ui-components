import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp } from './format.js';
import { Hold, holdButton, holdStyles } from './hold.js';
import type { NeoOption } from './list.js';
import './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/** Where the tongues of the fire stand, and how tall each is next to the others. */
const TONGUES: [number, number, number][] = [[30, .55, .1], [40, .85, .5], [50, 1, 0], [60, .8, .3], [70, .5, .7]];

/**
 * A gas or electric fireplace. Drag up or down in the fire for a bigger or smaller flame.
 * Lighting it takes holding, so that it does not happen by accident; putting it out takes a tap.
 *
 * @element neo-fireplace
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoFireplace extends NeoDevice {
  static override styles = [base, card, innerFocus, holdStyles, css`
    .box {
      position: relative;
      height: 200px;
      overflow: hidden;
      border: 1px solid var(--neo-edge);
      border-radius: 24px;
      box-shadow: var(--neo-sunk-2);
      cursor: ns-resize;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      transition: background-color .6s var(--neo-ease);
    }
    :host([on]) .box { background: #1c1411; }
    .glow { position: absolute; inset: 0; background: radial-gradient(70% 90% at 50% 100%, rgba(255, 120, 40, .55), rgba(255, 80, 20, .12) 55%, transparent 75%); opacity: 0; transition: opacity .6s var(--neo-ease); }
    :host([on]) .glow { opacity: calc(.35 + .65 * var(--f)); }
    .tongue {
      position: absolute;
      bottom: 30px;
      width: 15%;
      height: calc(var(--h) * (20% + 62% * var(--f)));
      translate: -50% 0;
      border-radius: 50% 50% 45% 45% / 75% 75% 25% 25%;
      background: radial-gradient(60% 55% at 50% 85%, #fff4c2 0%, #ffc24a 28%, #ff7a26 58%, rgba(220, 50, 20, 0) 100%);
      filter: blur(1.5px);
      mix-blend-mode: screen;
      transform-origin: 50% 100%;
      opacity: 0;
      transform: scaleY(.2);
      transition: height .5s var(--neo-ease), opacity .4s, transform .5s var(--neo-ease);
    }
    :host([on]) .tongue { opacity: 1; transform: none; }
    @media (prefers-reduced-motion: no-preference) {
      :host([on]) .tongue { animation: flicker 1.4s ease-in-out infinite alternate; animation-delay: calc(var(--d) * -1s); }
      @keyframes flicker {
        30% { transform: scaleY(1.08) skewX(-3deg); }
        60% { transform: scaleY(.92) skewX(2deg); }
        to { transform: scaleY(1.04) skewX(-1deg); }
      }
    }
    .pilot { position: absolute; left: 50%; bottom: 31px; width: 8px; height: 12px; translate: -50% 0; border-radius: 50% 50% 45% 45% / 70% 70% 30% 30%; background: radial-gradient(#cfe3ff, #4f86ff 70%, transparent); opacity: .9; }
    :host([on]) .pilot { opacity: 0; }
    .logs { position: absolute; left: 18%; right: 18%; bottom: 20px; height: 12px; border-radius: 6px; background: #6b5446; box-shadow: inset 0 -2px 3px rgba(0, 0, 0, .35); }
    :host([on]) .logs { background: #4a3328; box-shadow: inset 0 2px 4px rgba(255, 130, 50, .5); }
    .hint { position: absolute; top: 12px; right: 16px; color: var(--neo-muted); font-size: 14px; }
    :host([on]) .hint { color: #f3d9c6; }
    .box[aria-disabled=true] { border-style: dashed; box-shadow: none; cursor: not-allowed; }
    .state { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; margin-top: 14px; font-weight: 600; }
    .state b { font-weight: 800; }
    neo-segmented { margin-top: 14px; }
    .go { display: flex; margin-top: 16px; }
    .go .hold { flex: 1; }
    @media (forced-colors: active) { .tongue { forced-color-adjust: none; background: Highlight; } }
  `];

  /** It burns. */
  @property({ type: Boolean, reflect: true }) on = false;

  /** How big the flame is, from 1 to levels. */
  @property({ type: Number }) flame = 3;

  /** How many flame sizes there are. */
  @property({ type: Number }) levels = 5;

  /** When it goes out by itself, one of timers. Empty for never. */
  @property() timer = '';

  /** When it can go out by itself: strings, or objects with value and label. As an attribute it is JSON. */
  @property({ type: Array }) timers: NeoOption[] = [];

  /** A line about it, for example "Cold, pilot on". */
  @property() note = '';

  @state() private held = false;
  #before = 0;

  readonly #hold = new Hold(this, () => this.commitOnce('on', true), () => !this.disabled && !this.on);

  #set(value: number): void {
    const next = clamp(Math.round(value), 1, this.levels);
    if (next !== this.flame) this.commit('flame', next, 'input');
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    this.#set(1 + clamp((box.bottom - event.clientY - 30) / (box.height - 50), 0, 1) * (this.levels - 1));
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.flame;
    this.held = true;
    this.#follow(event);
  }

  #up(keep: boolean): void {
    if (!this.held) return;
    this.held = false;
    if (!keep) this.#set(this.#before);
    else if (this.flame !== this.#before) this.commit('flame', this.flame, 'change');
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, Home: -Infinity, End: Infinity }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    const next = clamp(this.flame + by, 1, this.levels);
    if (next !== this.flame) this.commitOnce('flame', next);
  }

  protected override render() {
    const timer = (event: Event) => this.take('timer', event);
    const size = fill(texts.flameOf, { value: this.flame, max: this.levels });
    const f = this.levels > 1 ? (clamp(this.flame, 1, this.levels) - 1) / (this.levels - 1) : 1;
    return html`
      <div class="box ${this.held ? 'held' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-orientation="vertical" aria-label=${[this.label, texts.flame].filter(Boolean).join(', ')}
        aria-disabled=${this.disabled ? 'true' : nothing} aria-valuemin="1" aria-valuemax=${this.levels} aria-valuenow=${clamp(this.flame, 1, this.levels)} aria-valuetext=${size}
        style=${styleMap({ '--f': String(f) })}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${() => this.#up(true)} @pointercancel=${() => this.#up(false)} @keydown=${this.#key}>
        <span class="glow"></span>
        ${TONGUES.map(([x, h, d]) => html`<span class="tongue" style=${styleMap({ left: `${x}%`, '--h': String(h), '--d': String(d) })}></span>`)}
        <span class="pilot"></span><span class="logs"></span>
        <span class="hint" aria-hidden="true">${texts.dragUpDown}</span>
      </div>
      <div class="state" aria-live="polite"><span>${this.note || (this.on ? texts.on : texts.cold)}</span><b>${this.on ? size : texts.off}</b></div>
      ${this.timers.length > 1 ? html`<neo-segmented label=${texts.timer} .options=${this.timers} .value=${this.timer} ?disabled=${this.disabled} @input=${timer} @change=${timer}></neo-segmented>` : nothing}
      ${this.on
        ? html`<neo-button class="go" ?disabled=${this.disabled} @click=${() => this.commitOnce('on', false)}>${texts.turnOff}</neo-button>`
        : html`<div class="go">${holdButton(this.#hold, { text: texts.holdToLight, icon: 'flame', primary: true, disabled: this.disabled })}</div>`}`;
  }
}

define('neo-fireplace', NeoFireplace);

declare global {
  interface HTMLElementTagNameMap { 'neo-fireplace': NeoFireplace }
}
