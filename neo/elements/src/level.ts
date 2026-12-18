import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { define } from './define.js';
import { NeoDevice } from './device.js';
import { clamp, format, snap } from './format.js';
import { base, card, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

/**
 * Sets how far something is filled: humidifier, dehumidifier, bathtub. Drag up or down in the tank.
 * The dashed line shows where it is now.
 *
 * @element neo-level
 * @fires {CustomEvent<NeoChangeDetail>} input - Something changes, also while dragging
 * @fires {CustomEvent<NeoChangeDetail>} change - The user is done. The detail says what changed
 */
export class NeoLevel extends NeoDevice {
  static override styles = [base, card, innerFocus, css`
    .row { display: flex; align-items: center; gap: 22px; }
    .tank { position: relative; flex: none; width: 92px; height: 190px; overflow: hidden; border: 1px solid var(--neo-edge); border-radius: 30px; box-shadow: var(--neo-sunk-1); cursor: ns-resize; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .fill { position: absolute; inset: auto 0 0; height: calc(100% * var(--at)); background: var(--neo-water); transition: height var(--neo-move) var(--neo-ease); }
    .held .fill { transition: none; }
    .here { position: absolute; left: 0; right: 0; bottom: calc(100% * var(--here) - 1px); border-top: 2px dashed var(--neo-ink); }
    .tank[aria-disabled=true] { border-style: dashed; box-shadow: none; cursor: not-allowed; }
    .tank[aria-disabled=true] .fill { background: var(--neo-shade); }
    .say { display: flex; flex-direction: column; min-width: 0; overflow-wrap: anywhere; }
    .title { color: var(--neo-muted); font-size: 14px; font-weight: 600; }
    b { font-size: 44px; font-weight: 800; letter-spacing: -.04em; line-height: 1.15; font-variant-numeric: tabular-nums; }
    .note { margin-top: 10px; color: var(--neo-muted); font-size: 15px; }
    @media (forced-colors: active) { .fill { forced-color-adjust: none; background: Highlight; } }
  `];

  /** Stands above the number, for example "Humidify to". */
  @property() heading = '';

  /** How far it should be filled. */
  @property({ type: Number }) target = 50;

  /** How far it is filled now. */
  @property({ type: Number }) current: number | undefined;

  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;

  /** The distance between two values. */
  @property({ type: Number }) step = 1;

  /** Goes behind the numbers. */
  @property() unit = '%';

  /** A line below, for example how long the tank lasts. */
  @property() note = '';

  @state() private held = false;
  #before = 0;

  #set(next: number): boolean {
    const value = snap(next, this.min, this.max, this.step);
    if (value === this.target) return false;
    this.commit('target', value, 'input');
    return true;
  }

  #follow(event: PointerEvent): void {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    this.#set(this.min + clamp((box.bottom - event.clientY) / box.height, 0, 1) * (this.max - this.min));
  }

  #down(event: PointerEvent): void {
    if (event.button || this.disabled) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#before = this.target;
    this.held = true;
    this.#follow(event);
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
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10, Home: -Infinity, End: Infinity }[event.key];
    if (!by || this.disabled) return;
    event.preventDefault();
    if (this.#set(clamp(this.target + by * this.step, this.min, this.max))) this.commit('target', this.target, 'change');
  }

  protected override render() {
    const part = (value: number) => String(this.max > this.min ? clamp((value - this.min) / (this.max - this.min), 0, 1) : 0);
    const say = (value: number) => format(this, value, this.unit);
    const now = this.current === undefined ? '' : fill(texts.now, { value: say(this.current) });
    return html`<div class="row">
      <div class="tank ${this.held ? 'held' : ''}" role="slider" tabindex=${this.disabled ? -1 : 0} aria-orientation="vertical" aria-label=${this.label || this.heading || texts.setTo} aria-disabled=${this.disabled ? 'true' : nothing}
        aria-valuemin=${this.min} aria-valuemax=${this.max} aria-valuenow=${clamp(this.target, this.min, this.max)} aria-valuetext=${[say(this.target), now].filter(Boolean).join(', ')}
        style=${styleMap({ '--at': part(this.target), '--here': part(this.current ?? 0) })}
        @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => { if (this.held) this.#follow(event); }} @pointerup=${this.#up} @pointercancel=${this.#cancel} @keydown=${this.#key}>
        <div class="fill"></div>${this.current === undefined ? nothing : html`<div class="here"></div>`}
      </div>
      <div class="say"><span class="title">${this.heading || texts.setTo}</span><b>${say(this.target)}</b>${now ? html`<span>${now}</span>` : nothing}${this.note ? html`<span class="note">${this.note}</span>` : nothing}</div>
    </div>`;
  }
}

define('neo-level', NeoLevel);

declare global {
  interface HTMLElementTagNameMap { 'neo-level': NeoLevel }
}
