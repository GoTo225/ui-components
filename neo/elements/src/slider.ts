import { css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel } from './aria.js';
import { NeoControl } from './control.js';
import { define } from './define.js';
import { clamp, digitsOf, format, snap } from './format.js';
import { base, focusRing } from './styles.js';

/** A groove with a thumb in it. */
export const railStyles = css`
    :host { --thumb: 30px; }
    @media (pointer: coarse) { :host { --thumb: 42px; } }
    .head { display: flex; justify-content: space-between; gap: 12px; }
    .head b { flex: none; font-weight: 700; font-variant-numeric: tabular-nums; }
    .rail { position: relative; height: 44px; }
    .track {
      position: absolute;
      inset: 14px 0;
      overflow: hidden;
      border: 1px solid var(--neo-edge);
      border-radius: 8px;
      background: var(--neo-slider-track, none);
      box-shadow: var(--neo-sunk-1);
    }
    .fill { height: 100%; width: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--at)); background: var(--neo-accent); opacity: var(--neo-slider-fill, 1); }
    .thumb {
      position: absolute;
      top: calc(50% - var(--thumb) / 2);
      inset-inline-start: calc((100% - var(--thumb)) * var(--at));
      width: var(--thumb);
      height: var(--thumb);
      border: 1px solid var(--neo-edge);
      border-radius: 50%;
      background: var(--neo-ground);
      box-shadow: 1px 2px 5px rgba(0, 0, 0, .35);
      transition: transform var(--neo-move) var(--neo-pop);
    }
    .held .thumb { transform: scale(1.1); transition-duration: var(--neo-press); }
    .inactive .track { border-style: dashed; box-shadow: none; }
    .inactive .fill { background: var(--neo-edge); }
    .inactive .thumb { box-shadow: none; }
    @media (forced-colors: active) {
      .fill { forced-color-adjust: none; background: Highlight; }
      .thumb { background: ButtonText; }
    }
`;

/**
 * Picks a number by dragging.
 *
 * @element neo-slider
 * @fires {Event} input - The value changes, also while dragging
 * @fires {Event} change - The user is done
 */
export class NeoSlider extends NeoControl {
  static override styles = [base, focusRing, railStyles, css`
    :host {
      display: block;
      min-width: 0;
      border-radius: 14px;
      color: var(--neo-ink);
      font-size: 16px;
      font-weight: 600;
      line-height: 1.4;
      cursor: pointer;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
    }
    :host([aria-disabled=true]) { color: var(--neo-muted); cursor: not-allowed; }
  `];

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** What it sets. Shown above it, with the value. */
  @property() label = '';

  /** Goes behind the value, for example "%" or "min". */
  @property() unit = '';

  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;

  /** The distance between two values. */
  @property({ type: Number }) step = 1;

  #value = 0;
  /** The chosen number. The attribute is the starting value. */
  @property({ type: Number })
  get value(): number { return this.#value; }
  set value(next: number) {
    const old = this.#value;
    this.#value = Number(next) || 0;
    this.internals.setFormValue(String(this.#value));
    this.requestUpdate('value', old);
  }

  protected readonly controlRole = 'slider';

  @state() private held = false;
  #before = 0;

  constructor() {
    super();
    this.internals.setFormValue('0');
    this.addEventListener('pointerdown', (event) => {
      if (event.button || this.inactive) return;
      this.setPointerCapture(event.pointerId);
      this.#before = this.value;
      this.held = true;
      this.#follow(event);
    });
    this.addEventListener('pointermove', (event) => { if (this.held) this.#follow(event); });
    this.addEventListener('pointerup', () => {
      if (!this.held) return;
      this.held = false;
      if (this.value !== this.#before) this.#say('change');
    });
    // The page scrolls instead: the finger never meant the slider.
    this.addEventListener('pointercancel', () => {
      if (!this.held) return;
      this.held = false;
      this.#set(this.#before);
    });
    this.addEventListener('keydown', (event) => {
      if (this.inactive) return;
      const forward = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
      const big = Math.max(this.step, snap((this.max - this.min) / 10, 0, this.max - this.min, this.step));
      const move: Record<string, number> = {
        ArrowRight: this.step * forward, ArrowLeft: -this.step * forward, ArrowUp: this.step, ArrowDown: -this.step,
        PageUp: big, PageDown: -big, Home: -Infinity, End: Infinity,
      };
      const by = move[event.key];
      if (by === undefined) return;
      event.preventDefault();
      if (this.#set(clamp(this.value + by, this.min, this.max))) this.#say('change');
    });
  }

  #follow(event: PointerEvent): void {
    const box = this.renderRoot.querySelector('.rail')!.getBoundingClientRect();
    const thumb = this.renderRoot.querySelector<HTMLElement>('.thumb')!.offsetWidth;
    const at = clamp((event.clientX - box.left - thumb / 2) / (box.width - thumb), 0, 1);
    const part = getComputedStyle(this).direction === 'rtl' ? 1 - at : at;
    this.#set(this.min + part * (this.max - this.min));
  }

  #set(next: number): boolean {
    const value = snap(next, this.min, this.max, this.step);
    if (value === this.value) return false;
    this.value = value;
    this.#say('input');
    return true;
  }

  #say(type: 'input' | 'change'): void {
    this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
  }

  formResetCallback(): void { this.value = Number(this.getAttribute('value') ?? 0); }
  formStateRestoreCallback(state: string | null): void { this.value = Number(state ?? 0); }

  get #text(): string { return format(this, this.value, this.unit, digitsOf(this.step, this.min, this.value)); }

  protected override updated(): void {
    super.updated();
    setLabel(this, this.label);
    setAttr(this, 'aria-valuemin', String(this.min));
    setAttr(this, 'aria-valuemax', String(this.max));
    setAttr(this, 'aria-valuenow', String(clamp(this.value, this.min, this.max)));
    setAttr(this, 'aria-valuetext', this.unit ? this.#text : null);
  }

  protected override render() {
    const at = this.max > this.min ? (clamp(this.value, this.min, this.max) - this.min) / (this.max - this.min) : 0;
    return html`
      ${this.label ? html`<div class="head"><span>${this.label}</span><b>${this.#text}</b></div>` : nothing}
      <div class=${classMap({ rail: true, held: this.held, inactive: this.inactive })} style=${styleMap({ '--at': String(at) })}>
        <div class="track"><div class="fill"></div></div>
        <div class="thumb"></div>
      </div>`;
  }
}

define('neo-slider', NeoSlider);

declare global {
  interface HTMLElementTagNameMap { 'neo-slider': NeoSlider }
}
