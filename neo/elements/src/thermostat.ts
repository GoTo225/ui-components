import { css, html, nothing, svg } from 'lit';
import { property, state } from 'lit/decorators.js';
import './button.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format, snap } from './format.js';
import './icon.js';
import './segmented.js';
import type { NeoSegmented } from './segmented.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

export type NeoThermostatMode = 'heat' | 'cool' | 'auto' | 'off';

const ALL: NeoThermostatMode[] = ['heat', 'cool', 'auto', 'off'];

/** What is usual for each kind. Every value can be set on its own as well. */
const KINDS = {
  room: { min: 10, max: 30, step: .5, modes: ALL },
  fridge: { min: 2, max: 8, step: 1, modes: [] },
  freezer: { min: -24, max: -14, step: 1, modes: [] },
  boiler: { min: 40, max: 65, step: 1, modes: [] },
} satisfies Record<string, { min: number; max: number; step: number; modes: NeoThermostatMode[] }>;

/** The dial leaves a quarter open at the bottom. */
const ARC = 'M41.75 190.25A105 105 0 1 1 190.25 190.25';

/**
 * Sets a temperature. Drag around the dial, or use the buttons.
 *
 * @element neo-thermostat
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoThermostat extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .dial { position: relative; width: 232px; max-width: 100%; height: 232px; margin: 0 auto; border-radius: 50%; cursor: pointer; touch-action: none; user-select: none; -webkit-user-select: none; }
    .dial[aria-disabled=true] { cursor: not-allowed; }
    .plate { position: absolute; inset: 22px; border-radius: 50%; box-shadow: var(--neo-raised-2); }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    path { fill: none; stroke-width: 10; stroke-linecap: round; }
    .rest { stroke: var(--neo-shade); }
    .done { stroke: var(--neo-accent); transition: stroke-dasharray var(--neo-move) var(--neo-ease), stroke var(--neo-move); }
    .held .done { transition: none; }
    .cool .done { stroke: var(--neo-water); }
    .off .done, [aria-disabled=true] .done { stroke: var(--neo-edge); }
    .here { stroke: var(--neo-ink); stroke-width: 3; }
    .middle { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; line-height: 1.35; pointer-events: none; }
    .middle span { color: var(--neo-muted); font-size: 15px; font-weight: 600; }
    .middle b { font-size: 54px; font-weight: 800; letter-spacing: -.04em; line-height: 1.1; font-variant-numeric: tabular-nums; }
    .middle .now { color: var(--neo-ink); font-weight: 500; }
    .off .middle b, [aria-disabled=true] .middle b { color: var(--neo-muted); }
    .buttons { display: flex; justify-content: center; gap: 16px; position: relative; margin-top: -38px; }
    neo-segmented { margin-top: 20px; }
    @media (forced-colors: active) { .rest { stroke: GrayText; } .done { stroke: Highlight; } }
  `];

  /** What it is for. It brings the usual range, steps and modes. A boiler is anything that heats water. */
  @property() kind: 'room' | 'fridge' | 'freezer' | 'boiler' = 'room';

  /** The temperature it should reach. */
  @property({ type: Number }) target = 20;

  /** The temperature now. */
  @property({ type: Number }) current: number | undefined;

  /** The lowest temperature. Without it, what is usual for its kind. */
  @property({ type: Number }) min: number | undefined;

  /** The highest temperature. Without it, what is usual for its kind. */
  @property({ type: Number }) max: number | undefined;

  /** The distance between two temperatures. Without it, what is usual for its kind. */
  @property({ type: Number }) step: number | undefined;

  /** What stands behind the numbers. */
  @property() unit = '°';

  /** What it does. A fridge and a freezer always cool. */
  @property() mode: 'heat' | 'cool' | 'auto' | 'off' = 'heat';

  /** What it can do. With less than two, there is nothing to choose. Without it, what is usual for its kind. As an attribute it is JSON. */
  @property({ type: Array }) modes: NeoThermostatMode[] | undefined;

  @state() private held = false;
  #before = 0;

  get #off(): boolean { return this.mode === 'off'; }

  get #min(): number { return this.min ?? this.#usual.min; }
  get #max(): number { return this.max ?? this.#usual.max; }
  get #step(): number { return this.step ?? this.#usual.step; }
  get #usual() { return KINDS[this.kind] ?? KINDS.room; }

  get #digits(): number { return this.#step % 1 ? 1 : 0; }

  #set(next: number): boolean {
    const value = snap(next, this.#min, this.#max, this.#step);
    if (value === this.target) return false;
    this.commit('target', value, 'input');
    return true;
  }

  #go(next: number): void {
    if (this.#set(next)) this.commit('target', this.target, 'change');
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    // 0 at the lower left, clockwise. The gap at the bottom belongs to the nearer end.
    const turn = (Math.atan2(y, x) * 180 / Math.PI - 135 + 720) % 360;
    const at = turn > 315 ? 0 : clamp(turn / 270, 0, 1);
    // Dragging past an end must not jump to the other one.
    const was = (this.target - this.#min) / (this.#max - this.#min);
    if (this.held && Math.abs(at - was) > .6) return;
    this.#set(this.#min + at * (this.#max - this.#min));
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled || this.#off) return;
    const dial = event.currentTarget as HTMLElement;
    const box = dial.getBoundingClientRect();
    // Only the ring takes the finger, so that the middle stays free for scrolling thumbs.
    const far = Math.hypot(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2) / (box.width / 2);
    if (far < .62) return;
    dial.setPointerCapture(event.pointerId);
    this.#before = this.target;
    this.#follow(event);
    this.held = true;
  }

  #up(): void {
    if (!this.held) return;
    this.held = false;
    if (this.target !== this.#before) this.commit('target', this.target, 'change');
  }

  #cancel(): void {
    if (!this.held) return;
    this.held = false;
    this.#set(this.#before);
  }

  #key(event: KeyboardEvent): void {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 4, PageDown: -4, Home: -Infinity, End: Infinity }[event.key];
    if (!by || this.disabled || this.#off) return;
    event.preventDefault();
    this.#go(clamp(this.target + by * this.#step, this.#min, this.#max));
  }

  protected override render() {
    const part = (value: number) => clamp((value - this.#min) / (this.#max - this.#min), 0, 1) * 100;
    const say = (value: number) => format(this, value, this.unit, this.#digits);
    const cold = this.kind === 'fridge' || this.kind === 'freezer';
    const does = cold && !this.#off ? 'cool' : this.mode;
    const modes = this.modes ?? this.#usual.modes;
    const title = { heat: texts.heatTo, cool: texts.coolTo, auto: texts.keepAt, off: texts.off }[does];
    const names = { heat: texts.heat, cool: texts.cool, auto: texts.auto, off: texts.off };
    const idle = this.disabled || this.#off;
    const now = this.current === undefined ? '' : fill(texts.now, { value: say(this.current) });
    const done = part(this.target);
    return html`
      <div class="dial ${does} ${this.held ? 'held' : ''}" role="slider" tabindex=${idle ? -1 : 0} aria-label=${this.label || texts.target} aria-disabled=${idle ? 'true' : nothing}
        aria-valuemin=${this.#min} aria-valuemax=${this.#max} aria-valuenow=${clamp(this.target, this.#min, this.#max)} aria-valuetext=${[this.#off ? texts.off : say(this.target), now].filter(Boolean).join(', ')}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${this.#up} @pointercancel=${this.#cancel} @keydown=${this.#key}>
        <div class="plate"></div>
        <svg aria-hidden="true" viewBox="0 0 232 232">
          <path class="rest" d=${ARC}></path>
          ${this.#off ? nothing : svg`<path class="done" d=${ARC} pathLength="100" stroke-dasharray=${`${done} 200`}></path>`}
          ${this.current === undefined ? nothing : svg`<path class="here" d="M116 5v12" transform=${`rotate(${part(this.current) * 2.7 - 135} 116 116)`}></path>`}
        </svg>
        <div class="middle"><span>${title}</span><b>${this.#off ? '–' : say(this.target)}</b><span class="now">${now}</span></div>
      </div>
      <div class="buttons">
        <neo-button icon-only aria-label=${texts.colder} ?disabled=${idle || this.target <= this.#min} @click=${() => this.#go(this.target - this.#step)}><neo-icon name="minus"></neo-icon></neo-button>
        <neo-button icon-only aria-label=${texts.warmer} ?disabled=${idle || this.target >= this.#max} @click=${() => this.#go(this.target + this.#step)}><neo-icon name="plus"></neo-icon></neo-button>
      </div>
      ${modes.length > 1 ? html`<neo-segmented label=${texts.mode} .options=${modes.map((value) => ({ value, label: names[value] }))} .value=${this.mode} ?disabled=${this.disabled}
        @input=${(event: Event) => event.stopPropagation()} @change=${(event: Event) => this.commitOnce('mode', (event.target as NeoSegmented).value, event)}></neo-segmented>` : nothing}`;
  }
}

define('neo-thermostat', NeoThermostat);

declare global {
  interface HTMLElementTagNameMap { 'neo-thermostat': NeoThermostat }
}
