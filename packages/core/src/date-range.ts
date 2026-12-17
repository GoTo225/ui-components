import { LitElement, css, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import './button.js';
import { Calendar, DAY, calendarStyles, monthOf, parse, today, write } from './calendar.js';
import { define } from './define.js';
import { floating, place } from './float.js';
import './icon.js';
import { base, glass, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** A time span that can be chosen with one tap. Days are written as 2026-12-31. */
export interface NeoDatePreset {
  label: string;
  start: string;
  end: string;
}

/**
 * Chooses from which day to which day. The calendar floats, so it is made of glass.
 *
 * @element neo-date-range
 * @fires {Event} input - Another time span was chosen
 * @fires {Event} change - Another time span was chosen
 */
export class NeoDateRange extends LitElement {
  static override styles = [base, innerFocus, glass, floating, calendarStyles, css`
    :host { display: inline-flex; color: var(--neo-ink); }
    .open { flex: 1; min-width: 0; }
    .panel { gap: 10px; width: 374px; max-width: calc(100vw - 16px); padding: 16px; font-size: 15px; line-height: 1.4; }
    .presets { display: flex; flex-wrap: wrap; gap: 8px; }
    .panel button { border: 0; background: none; cursor: pointer; }
    .presets button { min-height: 44px; padding: 0 16px; border-radius: 22px; background: var(--neo-glass-hover); box-shadow: var(--neo-raised-1); font-weight: 600; }
    .presets button[aria-pressed=true] { background: var(--neo-accent); color: var(--neo-on-accent); }
    @media (forced-colors: active) { .in, .first, .last { forced-color-adjust: none; background: Highlight; color: HighlightText; } }
  `];

  /** What the time span is for. Read out, not shown. */
  @property() label = '';

  /** The first day, as 2026-12-31. */
  @property() start = '';

  /** The last day, as 2026-12-31. */
  @property() end = '';

  /** The earliest day that can be chosen. */
  @property() min = '';

  /** The latest day that can be chosen. */
  @property() max = '';

  /** Time spans for one tap. Without it there are three common ones, an empty list shows none. As an attribute it is JSON. */
  @property({ type: Array }) presets: NeoDatePreset[] | undefined;

  /** Turns it off. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @query('.panel') private panel!: HTMLElement;
  @query('.open') private button!: HTMLElement;

  @state() private open = false;
  /** The first day is chosen, the last one is not. */
  @state() private from: number | null = null;
  #wasOpen = false;
  readonly #calendar: Calendar = new Calendar(this, {
    label: () => texts.chooseDates,
    min: () => this.min,
    max: () => this.max,
    // While choosing, the span follows the pointer and the keys.
    span: (): [number, number] => {
      const { day } = this.#calendar;
      return this.from === null ? [parse(this.start), parse(this.end)] : [Math.min(this.from, day), Math.max(this.from, day)];
    },
    pick: (day) => this.#pick(day),
    hover: (day) => { if (this.from !== null) this.#calendar.show(day); },
  });

  override connectedCallback(): void {
    super.connectedCallback();
    setRole(this, 'group');
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#watch(false);
    this.open = false;
  }

  protected override updated(): void {
    setLabel(this, this.label || texts.dates);
    setAttr(this, 'aria-disabled', this.disabled ? 'true' : null);
  }

  async #show(): Promise<void> {
    if (this.disabled || this.#wasOpen) { this.#wasOpen = false; return; }
    const start = parse(this.start);
    this.from = null;
    const day = Number.isNaN(start) ? this.#calendar.nearest(today()) : start;
    // The month with the last day is more useful: that is where people look.
    const end = Number.isNaN(parse(this.end)) ? day : parse(this.end);
    this.#calendar.show(monthOf(day) === monthOf(end) ? day : end);
    this.open = true;
    await this.updateComplete;
    this.panel.showPopover();
    place(this.panel, this.button);
    this.#watch(true);
    this.#calendar.focus();
  }

  #onToggle(event: ToggleEvent): void {
    if (event.newState !== 'closed') return;
    this.#watch(false);
    this.open = false;
  }

  #close(): void {
    this.panel.hidePopover();
    this.button.focus({ preventScroll: true });
  }

  #place = (event?: Event): void => {
    if (event?.type === 'scroll' && event.target === this.panel) return;
    if (!place(this.panel, this.button)) this.panel.hidePopover();
  };

  #watch(on: boolean): void {
    const change = on ? 'addEventListener' : 'removeEventListener';
    window[change]('resize', this.#place);
    window[change]('scroll', this.#place, true);
  }

  #set(start: number, end: number): void {
    const [a, b] = [write(Math.min(start, end)), write(Math.max(start, end))];
    const same = a === this.start && b === this.end;
    this.start = a;
    this.end = b;
    this.#close();
    if (same) return;
    this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    this.dispatchEvent(new Event('change', { bubbles: true }));
  }

  #pick(day: number): void {
    this.#calendar.show(day);
    if (this.from === null) this.from = day;
    else this.#set(this.from, day);
  }

  get #presets(): NeoDatePreset[] {
    if (this.presets) return this.presets;
    const now = today();
    return [
      { label: texts.last7Days, start: write(now - 6 * DAY), end: write(now) },
      { label: texts.last30Days, start: write(now - 29 * DAY), end: write(now) },
      { label: texts.monthToDate, start: write(monthOf(now)), end: write(now) },
    ];
  }

  protected override render() {
    const start = parse(this.start);
    const end = parse(this.end);
    const none = Number.isNaN(start) || Number.isNaN(end) || end < start;
    const thisYear = !none && [start, end].every((day) => new Date(day).getUTCFullYear() === new Date().getFullYear());
    const text = none ? texts.chooseDates : this.#calendar.format({ day: 'numeric', month: 'long', ...(!thisYear && { year: 'numeric' }) }).formatRange(start, end);
    return html`
      <neo-button class="open" aria-haspopup="dialog" aria-expanded=${String(this.open)} ?disabled=${this.disabled} @pointerdown=${() => { this.#wasOpen = this.open; }} @click=${this.#show}><neo-icon name="calendar"></neo-icon>${text}</neo-button>
      <div class="panel glass" popover="auto" role="dialog" aria-label=${texts.chooseDates} @beforetoggle=${this.#onToggle}>${this.open ? html`
        ${this.#presets.length ? html`<div class="presets">${this.#presets.map((one) => html`<button type="button" aria-pressed=${String(one.start === this.start && one.end === this.end)} @click=${() => this.#set(parse(one.start), parse(one.end))}>${one.label}</button>`)}</div>` : nothing}
        ${this.#calendar.render()}` : nothing}</div>`;
  }
}

define('neo-date-range', NeoDateRange);

declare global {
  interface HTMLElementTagNameMap { 'neo-date-range': NeoDateRange }
}
