import { LitElement, css, html, nothing } from 'lit';
import { property, query, state } from 'lit/decorators.js';
import { setAttr, setLabel, setRole } from './aria.js';
import './button.js';
import { define } from './define.js';
import { floating, place } from './float.js';
import { localeOf } from './format.js';
import './icon.js';
import { base, glass, innerFocus } from './styles.js';
import { texts } from './texts.js';

/** A time span that can be chosen with one tap. Days are written as 2026-12-31. */
export interface NeoDatePreset {
  label: string;
  start: string;
  end: string;
}

// Days are counted in UTC, so that changing to summer time cannot lose or double one.
const DAY = 86_400_000;
const parse = (text: string): number => (/^\d{4}-\d{2}-\d{2}$/.test(text) ? Date.parse(text) : NaN);
const write = (day: number): string => new Date(day).toISOString().slice(0, 10);
const today = (): number => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};
const monthOf = (day: number, by = 0): number => {
  const date = new Date(day);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + by, 1);
};

/** The first day of the week where this language is spoken: 1 is Monday, 7 is Sunday. */
function firstDayOf(locale: string | undefined): number {
  try {
    const info = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & { getWeekInfo?(): { firstDay: number }; weekInfo?: { firstDay: number } };
    const known = info.getWeekInfo?.() ?? info.weekInfo;
    if (known) return known.firstDay;
    return ['US', 'CA', 'MX', 'BR', 'JP', 'IN', 'IL', 'ZA', 'AU'].includes(info.maximize().region ?? '') ? 7 : 1;
  } catch { return 1; }
}

/**
 * Chooses from which day to which day. The calendar floats, so it is made of glass.
 *
 * @element neo-date-range
 * @fires {Event} input - Another time span was chosen
 * @fires {Event} change - Another time span was chosen
 */
export class NeoDateRange extends LitElement {
  static override styles = [base, innerFocus, glass, floating, css`
    :host { display: inline-flex; color: var(--neo-ink); }
    .open { flex: 1; min-width: 0; }
    .panel { gap: 10px; width: 374px; max-width: calc(100vw - 16px); padding: 16px; font-size: 15px; line-height: 1.4; }
    .presets { display: flex; flex-wrap: wrap; gap: 8px; }
    .panel button { border: 0; background: none; cursor: pointer; }
    .presets button { min-height: 44px; padding: 0 16px; border-radius: 22px; background: var(--neo-glass-hover); box-shadow: var(--neo-raised-1); font-weight: 600; }
    .presets button[aria-pressed=true] { background: var(--neo-accent); color: var(--neo-on-accent); }
    .month { display: flex; align-items: center; justify-content: space-between; font-weight: 700; }
    .month button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; }
    .month button:dir(rtl) { transform: scaleX(-1); }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th { height: 30px; padding: 0; font-size: 14px; font-weight: 600; }
    td { padding: 1px 0; }
    td button { display: block; width: 100%; height: 42px; padding: 0; border-radius: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
    td .in { background: color-mix(in srgb, var(--neo-accent) 20%, transparent); }
    td .first, td .last { background: var(--neo-accent); color: var(--neo-on-accent); font-weight: 800; }
    .first { border-start-start-radius: 21px; border-end-start-radius: 21px; }
    .last { border-start-end-radius: 21px; border-end-end-radius: 21px; }
    .now:not(.first, .last) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
    .panel button:disabled { opacity: .45; cursor: not-allowed; }
    @media (hover: hover) { td button:hover:not(.in, .first, .last, :disabled) { border-radius: 21px; background: var(--neo-glass-hover); } .month button:hover { background: var(--neo-glass-hover); } }
    td button:focus-visible { position: relative; outline-offset: -2px; }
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
  @state() private month = 0;
  /** The day the arrow keys stand on. */
  @state() private day = 0;
  /** The first day is chosen, the last one is not. */
  @state() private from: number | null = null;
  #wasOpen = false;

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

  #format(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const all: Intl.DateTimeFormatOptions = { ...options, timeZone: 'UTC' };
    try { return new Intl.DateTimeFormat(localeOf(this), all); }
    catch { return new Intl.DateTimeFormat(undefined, all); }
  }

  #allowed(day: number): boolean {
    return !(day < parse(this.min)) && !(day > parse(this.max));
  }

  async #show(): Promise<void> {
    if (this.disabled || this.#wasOpen) { this.#wasOpen = false; return; }
    const start = parse(this.start);
    this.from = null;
    this.day = Number.isNaN(start) ? today() : start;
    // The month with the last day is more useful: that is where people look.
    this.month = monthOf(Number.isNaN(parse(this.end)) ? this.day : parse(this.end));
    if (monthOf(this.day) !== this.month) this.day = parse(this.end);
    this.open = true;
    await this.updateComplete;
    this.panel.showPopover();
    place(this.panel, this.button);
    this.#watch(true);
    this.#focusDay();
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

  #focusDay(): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('td button[tabindex="0"]')?.focus({ preventScroll: true }));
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
    this.day = day;
    if (this.from === null) this.from = day;
    else this.#set(this.from, day);
  }

  #turn(by: number): void {
    this.month = monthOf(this.month, by);
    this.day = this.month;
  }

  #key(event: KeyboardEvent): void {
    const side = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    const week = (new Date(this.day).getUTCDay() - firstDayOf(localeOf(this)) + 14) % 7;
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: 7, ArrowUp: -7, Home: -week, End: 6 - week }[event.key];
    let next = by === undefined ? NaN : this.day + by * DAY;
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const month = monthOf(this.day, event.key === 'PageUp' ? -1 : 1);
      // From the 31st to a shorter month goes to its last day.
      next = Math.min(month + (new Date(this.day).getUTCDate() - 1) * DAY, monthOf(month, 1) - DAY);
    }
    if (Number.isNaN(next)) return;
    event.preventDefault();
    if (!this.#allowed(next)) return;
    this.day = next;
    this.month = monthOf(next);
    this.#focusDay();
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

  #calendar() {
    const { month } = this;
    const first = firstDayOf(localeOf(this));
    const lead = (new Date(month).getUTCDay() - first + 14) % 7;
    const days = Math.round((monthOf(month, 1) - month) / DAY);
    const weeks = Math.ceil((lead + days) / 7);
    const long = this.#format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const short = this.#format({ weekday: 'short' });
    // While choosing, the span follows the pointer and the keys.
    const [a, b] = this.from === null ? [parse(this.start), parse(this.end)] : [Math.min(this.from, this.day), Math.max(this.from, this.day)];
    const cell = (day: number) => {
      const classes = [day > a && day < b && 'in', day === a && 'first', day === b && 'last', day === today() && 'now'].filter(Boolean).join(' ');
      return html`<td role="gridcell" aria-selected=${String(day >= a && day <= b)}><button type="button" class=${classes} tabindex=${day === this.day ? 0 : -1} aria-label=${long.format(day)} aria-current=${day === today() ? 'date' : nothing}
        ?disabled=${!this.#allowed(day)} @click=${() => this.#pick(day)} @pointerenter=${() => { if (this.from !== null) this.day = day; }}>${new Date(day).getUTCDate()}</button></td>`;
    };
    return html`
      <div class="month">
        <button type="button" aria-label=${texts.previousMonth} ?disabled=${month <= parse(this.min)} @click=${() => this.#turn(-1)}><neo-icon name="left"></neo-icon></button>
        <span aria-live="polite">${this.#format({ month: 'long', year: 'numeric' }).format(month)}</span>
        <button type="button" aria-label=${texts.nextMonth} ?disabled=${monthOf(month, 1) > parse(this.max)} @click=${() => this.#turn(1)}><neo-icon name="right"></neo-icon></button>
      </div>
      <table role="grid" aria-label=${texts.chooseDates} @keydown=${this.#key}>
        <thead><tr>${Array.from({ length: 7 }, (_, i) => html`<th scope="col">${short.format(month + (i - lead) * DAY)}</th>`)}</tr></thead>
        <tbody>${Array.from({ length: weeks }, (_, week) => html`<tr>${Array.from({ length: 7 }, (_, i) => {
          const n = week * 7 + i - lead;
          return n < 0 || n >= days ? html`<td role="gridcell"></td>` : cell(month + n * DAY);
        })}</tr>`)}</tbody>
      </table>`;
  }

  protected override render() {
    const start = parse(this.start);
    const end = parse(this.end);
    const none = Number.isNaN(start) || Number.isNaN(end) || end < start;
    const thisYear = !none && [start, end].every((day) => new Date(day).getUTCFullYear() === new Date().getFullYear());
    const text = none ? texts.chooseDates : this.#format({ day: 'numeric', month: 'long', ...(!thisYear && { year: 'numeric' }) }).formatRange(start, end);
    return html`
      <neo-button class="open" aria-haspopup="dialog" aria-expanded=${String(this.open)} ?disabled=${this.disabled} @pointerdown=${() => { this.#wasOpen = this.open; }} @click=${this.#show}><neo-icon name="calendar"></neo-icon>${text}</neo-button>
      <div class="panel glass" popover="auto" role="dialog" aria-label=${texts.chooseDates} @beforetoggle=${this.#onToggle}>${this.open ? html`
        ${this.#presets.length ? html`<div class="presets">${this.#presets.map((one) => html`<button type="button" aria-pressed=${String(one.start === this.start && one.end === this.end)} @click=${() => this.#set(parse(one.start), parse(one.end))}>${one.label}</button>`)}</div>` : nothing}
        ${this.#calendar()}` : nothing}</div>`;
  }
}

define('neo-date-range', NeoDateRange);

declare global {
  interface HTMLElementTagNameMap { 'neo-date-range': NeoDateRange }
}
