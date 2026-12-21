import { css, html, nothing, type LitElement } from 'lit';
import { localeOf } from './format.js';
import './icon.js';
import { texts } from './texts.js';

// Days are counted in UTC, so that changing to summer time cannot lose or double one.
export const DAY = 86_400_000;
export const parse = (text: string): number => (/^\d{4}-\d{2}-\d{2}$/.test(text) ? Date.parse(text) : NaN);
export const write = (day: number): string => new Date(day).toISOString().slice(0, 10);
export const today = (): number => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};
export const monthOf = (day: number, by = 0): number => {
  const date = new Date(day);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + by, 1);
};

/** The first day of the week where this language is spoken: 1 is Monday, 7 is Sunday. */
export function firstDayOf(locale: string | undefined): number {
  try {
    const info = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & { getWeekInfo?(): { firstDay: number }; weekInfo?: { firstDay: number } };
    const known = info.getWeekInfo?.() ?? info.weekInfo;
    if (known) return known.firstDay;
    return ['US', 'CA', 'MX', 'BR', 'JP', 'IN', 'IL', 'ZA', 'AU'].includes(info.maximize().region ?? '') ? 7 : 1;
  } catch { return 1; }
}

export const calendarStyles = css`
  .calendar { display: flex; flex-direction: column; gap: 10px; font-size: 15px; line-height: 1.4; }
  .calendar button { border: 0; background: none; cursor: pointer; }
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
  .calendar button:disabled { opacity: .45; cursor: not-allowed; }
  @media (hover: hover) { td button:hover:not(.in, .first, .last, :disabled) { border-radius: 21px; background: var(--neo-glass-hover); } .month button:hover { background: var(--neo-glass-hover); } }
  td button:focus-visible { position: relative; outline-offset: -2px; }
`;

interface CalendarOptions {
  label(): string;
  min(): string;
  max(): string;
  /** The first and the last chosen day. NaN if there is none. */
  span(): [number, number];
  pick(day: number): void;
  hover?(day: number): void;
  disabled?(): boolean;
}

/** One month to choose days from. Shared by everything that asks for dates. */
export class Calendar {
  month = 0;
  /** The day the arrow keys stand on. */
  day = 0;

  constructor(private readonly host: LitElement, private readonly o: CalendarOptions) {}

  show(day: number, month = monthOf(day)): void {
    this.day = day;
    this.month = month;
    this.host.requestUpdate();
  }

  focus(): void {
    void this.host.updateComplete.then(() => this.host.renderRoot.querySelector<HTMLElement>('td button[tabindex="0"]')?.focus({ preventScroll: true }));
  }

  format(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const all: Intl.DateTimeFormatOptions = { ...options, timeZone: 'UTC' };
    try { return new Intl.DateTimeFormat(localeOf(this.host), all); }
    catch { return new Intl.DateTimeFormat(undefined, all); }
  }

  /** The nearest day that can be chosen. */
  nearest(day: number): number {
    const [min, max] = [parse(this.o.min()), parse(this.o.max())];
    return day < min ? min : day > max ? max : day;
  }

  allowed(day: number): boolean {
    return !(day < parse(this.o.min())) && !(day > parse(this.o.max()));
  }

  #turn(by: number): void {
    this.show(monthOf(this.month, by));
  }

  #key(event: KeyboardEvent): void {
    const side = getComputedStyle(this.host).direction === 'rtl' ? -1 : 1;
    const week = (new Date(this.day).getUTCDay() - firstDayOf(localeOf(this.host)) + 14) % 7;
    const by = { ArrowRight: side, ArrowLeft: -side, ArrowDown: 7, ArrowUp: -7, Home: -week, End: 6 - week }[event.key];
    let next = by === undefined ? NaN : this.day + by * DAY;
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      const month = monthOf(this.day, event.key === 'PageUp' ? -1 : 1);
      // From the 31st to a shorter month goes to its last day.
      next = Math.min(month + (new Date(this.day).getUTCDate() - 1) * DAY, monthOf(month, 1) - DAY);
    }
    if (Number.isNaN(next)) return;
    event.preventDefault();
    if (!this.allowed(next)) return;
    this.show(next);
    this.focus();
  }

  render() {
    const { month } = this;
    const first = firstDayOf(localeOf(this.host));
    const lead = (new Date(month).getUTCDay() - first + 14) % 7;
    const days = Math.round((monthOf(month, 1) - month) / DAY);
    const weeks = Math.ceil((lead + days) / 7);
    const long = this.format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const short = this.format({ weekday: 'short' });
    const [a, b] = this.o.span();
    const off = this.o.disabled?.() ?? false;
    const cell = (day: number) => {
      const classes = [day > a && day < b && 'in', day === a && 'first', day === b && 'last', day === today() && 'now'].filter(Boolean).join(' ');
      return html`<td role="gridcell" aria-selected=${String(day >= a && day <= b)}><button type="button" class=${classes} tabindex=${day === this.day ? 0 : -1} aria-label=${long.format(day)} aria-current=${day === today() ? 'date' : nothing}
        ?disabled=${off || !this.allowed(day)} @click=${() => this.o.pick(day)} @pointerenter=${() => this.o.hover?.(day)}>${new Date(day).getUTCDate()}</button></td>`;
    };
    return html`<div class="calendar">
      <div class="month">
        <button type="button" aria-label=${texts.previousMonth} ?disabled=${off || month <= parse(this.o.min())} @click=${() => this.#turn(-1)}><neo-icon name="left"></neo-icon></button>
        <span aria-live="polite">${this.format({ month: 'long', year: 'numeric' }).format(month)}</span>
        <button type="button" aria-label=${texts.nextMonth} ?disabled=${off || monthOf(month, 1) > parse(this.o.max())} @click=${() => this.#turn(1)}><neo-icon name="right"></neo-icon></button>
      </div>
      <table role="grid" aria-label=${this.o.label()} @keydown=${(event: KeyboardEvent) => this.#key(event)}>
        <thead><tr>${Array.from({ length: 7 }, (_, i) => html`<th scope="col">${short.format(month + (i - lead) * DAY)}</th>`)}</tr></thead>
        <tbody>${Array.from({ length: weeks }, (_, week) => html`<tr>${Array.from({ length: 7 }, (_, i) => {
          const n = week * 7 + i - lead;
          return n < 0 || n >= days ? html`<td role="gridcell"></td>` : cell(month + n * DAY);
        })}</tr>`)}</tbody>
      </table></div>`;
  }
}
