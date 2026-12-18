import { css, html, nothing, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import { setAttr } from './aria.js';
import './button.js';
import { define } from './define.js';
import { NeoPicker, pickerStyles } from './picker.js';
import { base } from './styles.js';
import { texts } from './texts.js';

type Unit = 'h' | 'm';
const SIZE = { h: 24, m: 60 };
/** One card, from letting go to lying still. */
const FALL = 340;
/** A long run shows at most this many cards, and lasts about this long. */
const CARDS = 20;
const RUN = 800;
const two = (n: number): string => String(n).padStart(2, '0');
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A time of day, typed or set on a clock with falling cards.
 * Drag a card up or down, hold a button to run, or type the digits.
 *
 * @element neo-time-picker
 * @fires {Event} input - The time changes, also while it runs
 * @fires {Event} change - The user is done
 */
export class NeoTimePicker extends NeoPicker {
  static override styles = [base, ...pickerStyles, css`
    .panel { width: 350px; }
    .ground { max-width: 330px; padding: 24px 12px; }
    .clock { display: flex; flex-direction: column; align-items: center; gap: 18px; }
    .case { display: flex; align-items: center; justify-content: center; gap: 14px; box-sizing: border-box; width: 100%; max-width: 310px; padding: 16px; border-radius: 26px; box-shadow: var(--neo-sunk-2); }
    .dots { display: flex; flex-direction: column; gap: 18px; }
    .dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--neo-accent); }
    /* Black cards with ivory digits, in both themes: that is what they looked like. */
    .card { position: relative; flex: 0 1 118px; min-width: 0; height: 136px; border-radius: 12px; perspective: 480px; container-type: inline-size; touch-action: none; cursor: ns-resize; user-select: none; -webkit-user-select: none; }
    .half { position: absolute; inset-inline: 0; height: 50%; overflow: hidden; color: #F4F1E6; backface-visibility: hidden; }
    .half b { display: block; height: 136px; font: 700 min(106px, 84cqi)/134px 'Archivo Narrow', 'Arial Narrow', Arial, sans-serif; font-variant-numeric: tabular-nums; text-align: center; }
    .half i { position: absolute; inset: 0; background: #000; opacity: 0; }
    .half small { position: absolute; top: 5px; inset-inline-start: 9px; font: 700 12px/16px Arial, sans-serif; }
    .top { top: 0; border-radius: 12px 12px 3px 3px; background: linear-gradient(#303836, #1D2321); transform-origin: 50% 100%; }
    .low { bottom: 0; border-radius: 3px 3px 12px 12px; background: linear-gradient(#1D2321, #353E3B); transform-origin: 50% 0; }
    .low b { margin-top: -68px; }
    .top.falls { transform: rotateX(-90deg); }
    .card::after { content: ""; position: absolute; inset-inline: 0; top: calc(50% - 1px); height: 2px; background: #0B0E0D; }
    .card::before { content: ""; position: absolute; z-index: 1; inset-inline: -3px; top: calc(50% - 11px); height: 22px; background: linear-gradient(90deg, #97A09C 6px, transparent 6px calc(100% - 6px), #97A09C calc(100% - 6px)); }
    .keys { display: flex; justify-content: center; gap: 38px; width: 100%; max-width: 274px; }
    .keys div { flex: 0 1 118px; display: flex; gap: 8px; }
    .keys neo-button { flex: 1; min-width: 0; touch-action: manipulation; }
    .off .half b { opacity: .6; }
    .off .card { cursor: not-allowed; }
    @media (forced-colors: active) { .half { border: 1px solid CanvasText; } }
  `];

  protected readonly native: HTMLInputElement = Object.assign(document.createElement('input'), { type: 'time' });
  protected readonly icon = 'clock';
  protected readonly first = '.card';
  protected get opens(): string { return texts.chooseTime; }

  /** The minutes between two times. */
  @property({ type: Number }) step = 1;

  /** The earliest time, as 06:30. */
  @property() min = '';

  /** The latest time, as 22:00. */
  @property() max = '';

  /** 12 or 24 on the cards. Without it, as usual where the user lives. */
  @property({ type: Number }) hours: number | undefined;

  #timer = 0;
  #moved = false;
  #grab: number | null = null;
  #pace = FALL;
  #typed = { unit: '', text: '', at: 0 };
  /** What the cards show, and what they showed before. A card only ever falls forward, like on the real thing. */
  #cards: Record<Unit, { at: number | null; now: string; old: string; timer: number; run?: { goal: number; stride: number; duration: number } }> = {
    h: { at: null, now: '', old: '', timer: 0 },
    m: { at: null, now: '', old: '', timer: 0 },
  };
  #falling = new Map<Unit, number>();

  protected override prepare(): void {
    setAttr(this.native, 'min', this.min || null);
    setAttr(this.native, 'max', this.max || null);
    this.native.step = String(this.step > 0 ? this.step * 60 : 60);
    super.prepare();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#stop();
    for (const card of Object.values(this.#cards)) { clearTimeout(card.timer); card.timer = 0; }
  }

  get #parts(): Record<Unit, number> | null {
    const found = /^(\d\d):(\d\d)/.exec(this.value);
    return found && { h: Number(found[1]), m: Number(found[2]) };
  }

  get #twelve(): boolean {
    return this.hours ? this.hours === 12 : !!new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
  }

  #set(to: Partial<Record<Unit, number>>, pace: number): void {
    const { h, m } = { ...(this.#parts ?? this.#now), ...to };
    const next = `${two(h)}:${two(m)}`;
    if (next === this.value) return;
    this.#pace = pace;
    this.#moved = true;
    this.choose(next, 'input');
  }

  /** Now, at the last full step. */
  get #now(): Record<Unit, number> {
    const now = new Date();
    const step = this.step > 1 ? this.step : 1;
    return { h: now.getHours(), m: Math.floor(now.getMinutes() / step) * step };
  }

  #turn(unit: Unit, by: number, pace = FALL): void {
    const parts = this.#parts;
    // The first touch on an empty clock sets it going from now.
    if (!parts) { this.#set({}, pace); return; }
    const step = unit === 'm' && this.step > 1 ? Math.min(this.step, 60) : 1;
    const last = Math.floor((SIZE[unit] - 1) / step) * step;
    let at = parts[unit];
    for (let i = Math.abs(by); i > 0; i--) {
      at = by > 0 ? Math.floor(at / step) * step + step : Math.ceil(at / step) * step - step;
      if (at > last) at = 0;
      if (at < 0) at = last;
    }
    this.#set({ [unit]: at }, pace);
  }

  /** The user let go. */
  #stop(): void {
    clearTimeout(this.#timer);
    this.#grab = null;
    if (!this.#moved) return;
    this.#moved = false;
    this.tell('change');
  }

  #hold(event: PointerEvent, unit: Unit, by: 1 | -1): void {
    if (event.button || this.inactive) return;
    this.#stop();
    this.#turn(unit, by);
    const run = () => {
      this.#turn(unit, by, 105);
      this.#timer = window.setTimeout(run, 110);
    };
    this.#timer = window.setTimeout(run, 380);
  }

  #down(event: PointerEvent): void {
    if (event.button || this.inactive) return;
    this.#stop();
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    this.#grab = event.clientY;
  }

  #drag(event: PointerEvent, unit: Unit): void {
    if (this.#grab === null) return;
    const steps = Math.trunc((this.#grab - event.clientY) / 20);
    if (!steps) return;
    this.#grab -= steps * 20;
    this.#turn(unit, steps, 140);
  }

  #key(event: KeyboardEvent, unit: Unit): void {
    if (this.inactive || event.ctrlKey || event.metaKey || event.altKey) return;
    const far = unit === 'h' ? 6 : Math.max(1, Math.round(10 / Math.max(1, this.step)));
    const by = { ArrowUp: 1, ArrowDown: -1, PageUp: far, PageDown: -far }[event.key];
    if (by) this.#turn(unit, by, event.repeat ? 105 : FALL);
    else if (/^\d$/.test(event.key)) this.#type(unit, event.key);
    else return;
    event.preventDefault();
    this.#stop();
  }

  /** Two digits after one another are one number. */
  #type(unit: Unit, digit: string): void {
    const now = performance.now();
    const before = this.#typed.unit === unit && now - this.#typed.at < 1200 ? this.#typed.text : '';
    const both = Number(before + digit);
    const at = both < SIZE[unit] ? both : Number(digit);
    this.#typed = { unit, text: before || both * 10 >= SIZE[unit] ? '' : digit, at: now };
    this.#set({ [unit]: at }, FALL);
  }

  /** The cards run there by themselves, forward only. */
  #toNow(): void {
    this.#stop();
    this.#set(this.#now, FALL);
    this.#stop();
  }

  #text(unit: Unit, at: number | null): string {
    if (at === null) return '--';
    return unit === 'h' && this.#twelve ? String(at % 12 || 12) : two(at);
  }

  /** The cards of a unit in the order they hang, with the ones it shows now among them. */
  #order(unit: Unit, ...also: number[]): number[] {
    const step = unit === 'm' && this.step > 1 ? Math.min(this.step, 60) : 1;
    const all = new Set(also);
    for (let at = 0; at < SIZE[unit]; at += step) all.add(at);
    return [...all].sort((a, b) => a - b);
  }

  /** Lets the next card fall, until the card shows the time. */
  #run(unit: Unit, fresh: boolean): void {
    const card = this.#cards[unit];
    card.timer = 0;
    const goal = this.#parts?.[unit] ?? null;
    if (card.at === goal) { card.run = undefined; return; }
    if (goal === null || card.at === null || calm()) {
      card.at = goal;
      card.old = card.now = this.#text(unit, goal);
      card.run = undefined;
      this.requestUpdate();
      return;
    }
    const order = this.#order(unit, card.at, goal);
    const from = order.indexOf(card.at);
    const left = (order.indexOf(goal) - from + order.length) % order.length;
    // Far away it runs, brrr, at one even pace, and skips cards so that it is there in a moment.
    if (card.run?.goal !== goal) {
      const stride = Math.ceil(left / CARDS);
      card.run = { goal, stride, duration: Math.max(40, Math.min(this.#pace, 160, RUN / Math.ceil(left / stride))) };
    }
    const { stride } = card.run;
    // A single card falls at the pace it was asked for; the last card of a run lands a little slower.
    const duration = left === 1 ? (fresh ? this.#pace : Math.max(card.run.duration, 200)) : card.run.duration;
    card.old = card.now;
    card.at = order[(from + Math.min(stride, left)) % order.length]!;
    card.now = this.#text(unit, card.at);
    this.#falling.set(unit, duration);
    this.requestUpdate();
    if (card.at !== goal) card.timer = window.setTimeout(() => this.#run(unit, false), duration);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    const parts = this.#parts;
    const shown = !!this.renderRoot.querySelector('.card');
    for (const unit of ['h', 'm'] as const) {
      const card = this.#cards[unit];
      const goal = parts ? parts[unit] : null;
      if (card.timer) continue;
      if (!shown || card.at === goal) {
        card.at = goal;
        const text = this.#text(unit, goal);
        if (card.now !== text) card.old = card.now = text;
        continue;
      }
      this.#run(unit, true);
    }
  }

  protected override updated(): void {
    super.updated();
    const falling = [...this.#falling];
    this.#falling.clear();
    this.#pace = FALL;
    if (!falling.length || calm()) return;
    for (const [unit, duration] of falling) {
      const card = this.renderRoot.querySelector(`.card.${unit}`);
      if (!card) continue;
      const play = (part: string, frames: Keyframe[]) => {
        const element = card.querySelector(part)!;
        for (const one of element.getAnimations()) one.cancel();
        element.animate(frames, { duration });
      };
      // Falls, lands, settles.
      play('.top.falls', [{ transform: 'rotateX(0)', easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'rotateX(-90deg)', offset: .48 }, { transform: 'rotateX(-90deg)' }]);
      play('.top.falls i', [{ opacity: 0 }, { opacity: .55, offset: .48 }, { opacity: .55 }]);
      play('.low.falls', [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(90deg)', offset: .48, easing: 'cubic-bezier(.2, .5, .5, 1)' }, { transform: 'rotateX(0)', offset: .82 }, { transform: 'rotateX(7deg)', offset: .91 }, { transform: 'rotateX(0)' }]);
      play('.low.falls i', [{ opacity: .5 }, { opacity: .5, offset: .48 }, { opacity: 0, offset: .82 }, { opacity: 0 }]);
    }
  }

  #card(unit: Unit) {
    const { now, old } = this.#cards[unit];
    const parts = this.#parts;
    const halfOf = (at: number | null | undefined) => unit === 'h' && this.#twelve && at != null ? (at < 12 ? 'AM' : 'PM') : '';
    const half = halfOf(parts?.h);
    // The mark is printed on the card, so it goes with the card that shows.
    const mark = halfOf(this.#cards.h.at) ? html`<small>${halfOf(this.#cards.h.at)}</small>` : nothing;
    return html`<div class="card ${unit}" role="spinbutton" tabindex=${this.inactive ? -1 : 0} aria-label=${unit === 'h' ? texts.hour : texts.minuteOf} aria-disabled=${this.inactive ? 'true' : nothing}
      aria-valuemin="0" aria-valuemax=${SIZE[unit] - 1} aria-valuenow=${parts ? parts[unit] : nothing} aria-valuetext=${parts ? `${this.#text(unit, parts[unit])} ${half}`.trim() : texts.noValue}
      @pointerdown=${this.#down} @pointermove=${(event: PointerEvent) => this.#drag(event, unit)} @pointerup=${this.#stop} @pointercancel=${this.#stop} @keydown=${(event: KeyboardEvent) => this.#key(event, unit)}>
      <div class="half top" aria-hidden="true">${mark}<b>${now}</b></div>
      <div class="half low" aria-hidden="true"><b>${old}</b></div>
      <div class="half top falls" aria-hidden="true">${mark}<b>${old}</b><i></i></div>
      <div class="half low falls" aria-hidden="true"><b>${now}</b><i></i></div>
    </div>`;
  }

  #buttons(unit: Unit, less: string, more: string) {
    const button = (by: 1 | -1, label: string) => html`<neo-button icon-only aria-label=${label} ?disabled=${this.inactive}
      @pointerdown=${(event: PointerEvent) => this.#hold(event, unit, by)} @pointerup=${this.#stop} @pointerleave=${this.#stop} @pointercancel=${this.#stop} @contextmenu=${(event: Event) => event.preventDefault()}
      @click=${(event: MouseEvent) => { if (!event.detail) { this.#turn(unit, by); this.#stop(); } }}><neo-icon name=${by > 0 ? 'up' : 'down'}></neo-icon></neo-button>`;
    return html`<div>${button(-1, less)}${button(1, more)}</div>`;
  }

  protected surface() {
    return html`<div class="clock">
      <div class="case" dir="ltr">${this.#card('h')}<span class="dots" aria-hidden="true"><i></i><i></i></span>${this.#card('m')}</div>
      <div class="keys" dir="ltr">${this.#buttons('h', texts.hourBack, texts.hourForward)}${this.#buttons('m', texts.minuteBack, texts.minuteForward)}</div>
      <neo-button ?disabled=${this.inactive} @click=${this.#toNow}>${texts.setToNow}</neo-button>
    </div>`;
  }
}

define('neo-time-picker', NeoTimePicker);

declare global {
  interface HTMLElementTagNameMap { 'neo-time-picker': NeoTimePicker }
}
