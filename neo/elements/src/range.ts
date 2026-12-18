import { LitElement, css, html, nothing } from 'lit';
import { property, state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import { setAttr, setLabel, setRole } from './aria.js';
import { define } from './define.js';
import { clamp, digitsOf, format, snap } from './format.js';
import { railStyles } from './slider.js';
import { base, innerFocus } from './styles.js';
import { fill, texts } from './texts.js';

type End = 'start' | 'end';

/**
 * From where to where, on one rail with two thumbs. Form data holds both numbers under the same name.
 *
 * @element neo-range
 * @fires {Event} input - One end changes, also while dragging
 * @fires {Event} change - The user is done
 */
export class NeoRange extends LitElement {
  static readonly formAssociated = true;
  static override shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = [base, innerFocus, railStyles, css`
    :host { display: block; min-width: 0; color: var(--neo-ink); font-size: 16px; font-weight: 600; line-height: 1.4; }
    .rail { cursor: pointer; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
    .fill { margin-inline-start: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--from)); width: calc((100% - var(--thumb)) * (var(--to) - var(--from))); }
    .thumb.held { z-index: 1; transform: scale(1.1); transition-duration: var(--neo-press); }
    :host([aria-disabled=true]) { color: var(--neo-muted); }
    .inactive { cursor: not-allowed; }
  `];

  readonly #internals = this.attachInternals();

  /** Its name in form data. */
  @property({ reflect: true }) name = '';

  /** What it sets. Shown above it, with both values. */
  @property() label = '';

  /** Goes behind the values, for example "%" or "°". */
  @property() unit = '';

  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;

  /** The distance between two values. */
  @property({ type: Number }) step = 1;

  /** The lower number. The attribute is the starting value. */
  @property({ type: Number }) start = 0;

  /** The higher number. The attribute is the starting value. */
  @property({ type: Number }) end = 100;

  /** Turns it off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private disabledByForm = false;
  @state() private held: End | null = null;
  #before: [number, number] = [0, 0];
  #from = 0;

  override requestUpdate(...args: Parameters<LitElement['requestUpdate']>): void {
    super.requestUpdate(...args);
    // At once, not with the next render: a handler may read the form straight away.
    if (['start', 'end', 'name'].includes(String(args[0]))) this.#store();
  }

  #store(): void {
    const data = new FormData();
    if (this.name) for (const one of [this.start, this.end]) data.append(this.name, String(one));
    this.#internals.setFormValue(this.name ? data : null, `${this.start},${this.end}`);
  }

  get form(): HTMLFormElement | null { return this.#internals.form; }
  formDisabledCallback(disabled: boolean): void { this.disabledByForm = disabled; }
  formResetCallback(): void {
    this.start = Number(this.getAttribute('start') ?? 0);
    this.end = Number(this.getAttribute('end') ?? 100);
  }
  formStateRestoreCallback(state: string | null): void {
    const [start, end] = String(state).split(',').map(Number);
    if (Number.isFinite(start) && Number.isFinite(end)) Object.assign(this, { start, end });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  get #off(): boolean { return this.disabled || this.disabledByForm; }

  #say(type: 'input' | 'change'): void { this.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' })); }

  /** The two ends can meet, but not pass each other. */
  #set(end: End, to: number): boolean {
    const next = snap(to, this.min, this.max, this.step);
    const value = end === 'start' ? Math.min(next, this.end) : Math.max(next, this.start);
    if (value === this[end]) return false;
    this[end] = value;
    this.#say('input');
    return true;
  }

  #at(event: PointerEvent): number {
    const rail = this.renderRoot.querySelector('.rail')!.getBoundingClientRect();
    const thumb = this.renderRoot.querySelector<HTMLElement>('.thumb')!.offsetWidth;
    const part = clamp((event.clientX - rail.left - thumb / 2) / (rail.width - thumb), 0, 1);
    return this.min + (getComputedStyle(this).direction === 'rtl' ? 1 - part : part) * (this.max - this.min);
  }

  #down(event: PointerEvent): void {
    if (event.button || this.#off) return;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    const at = this.#at(event);
    this.#before = [this.start, this.end];
    this.#from = at;
    const [a, b] = [Math.abs(at - this.start), Math.abs(at - this.end)];
    // Lying on top of each other, the side decides. At the near end there is only one way to go.
    this.held = a === b ? (at > this.end || this.start <= this.min ? 'end' : 'start') : a < b ? 'start' : 'end';
    this.#set(this.held, at);
    this.#focus();
  }

  #focus(): void { this.renderRoot.querySelector<HTMLElement>(`.thumb.${this.held}`)?.focus({ preventScroll: true }); }

  #move(event: PointerEvent): void {
    if (!this.held) return;
    const at = this.#at(event);
    const [start, end] = this.#before;
    // Both thumbs in one place: the first move shows which one is meant.
    if (start === end && this.start === start && this.end === end && at !== this.#from) {
      this.held = at > this.#from ? 'end' : 'start';
      this.#focus();
    }
    this.#set(this.held, at);
  }

  #drop(keep: boolean): void {
    if (!this.held) return;
    this.held = null;
    const [start, end] = this.#before;
    if (start === this.start && end === this.end) return;
    if (keep) { this.#say('change'); return; }
    // The page scrolls instead: the finger never meant the thumb.
    Object.assign(this, { start, end });
    this.#say('input');
  }

  #key(event: KeyboardEvent, end: End): void {
    if (this.#off) return;
    const forward = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const { step } = this;
    const big = Math.max(step, snap((this.max - this.min) / 10, 0, this.max - this.min, step));
    const by = { ArrowRight: step * forward, ArrowLeft: -step * forward, ArrowUp: step, ArrowDown: -step, PageUp: big, PageDown: -big, Home: -Infinity, End: Infinity }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    if (this.#set(end, clamp(this[end] + by, this.min, this.max))) this.#say('change');
  }

  protected override updated(): void {
    setLabel(this, this.label);
    setAttr(this, 'aria-disabled', this.#off ? 'true' : null);
  }

  protected override render() {
    const say = (value: number) => format(this, value, this.unit, digitsOf(this.step, this.min, this.start, this.end));
    const part = (value: number) => (this.max > this.min ? (clamp(value, this.min, this.max) - this.min) / (this.max - this.min) : 0);
    const thumb = (end: End, label: string) => html`<div class="thumb ${end} ${this.held === end ? 'held' : ''}" role="slider" tabindex=${this.#off ? -1 : 0} aria-label=${label} style=${styleMap({ '--at': String(part(this[end])) })}
      aria-valuemin=${end === 'start' ? this.min : this.start} aria-valuemax=${end === 'start' ? this.end : this.max} aria-valuenow=${this[end]} aria-valuetext=${this.unit ? say(this[end]) : nothing} aria-disabled=${this.#off ? 'true' : nothing}
      @keydown=${(event: KeyboardEvent) => this.#key(event, end)}></div>`;
    return html`
      ${this.label ? html`<div class="head"><span>${this.label}</span><b>${fill(texts.fromTo, { from: say(this.start), to: say(this.end) })}</b></div>` : nothing}
      <div class="rail ${this.#off ? 'inactive' : ''}" style=${styleMap({ '--from': String(part(this.start)), '--to': String(part(this.end)) })} @pointerdown=${this.#down} @pointermove=${this.#move} @pointerup=${() => this.#drop(true)} @pointercancel=${() => this.#drop(false)}>
        <div class="track"><div class="fill"></div></div>
        ${thumb('start', texts.lowest)}${thumb('end', texts.highest)}
      </div>`;
  }
}

define('neo-range', NeoRange);

declare global {
  interface HTMLElementTagNameMap { 'neo-range': NeoRange }
}
